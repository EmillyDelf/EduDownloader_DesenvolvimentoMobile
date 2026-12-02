import logging
from pathlib import Path
from types import SimpleNamespace
from uuid import uuid4

from fastapi.responses import StreamingResponse
from fastapi.testclient import TestClient
import pytest

from app.errors import ServiceError
from app.jobs import JobManager
from app.main import create_app
from app.plans import title
from app.processor import has_mp3_header
from app.storage import Storage


def test_result_publication_and_delivery_stay_inside_the_owning_workspace(tmp_path):
    settings = SimpleNamespace(data_dir=tmp_path, workers=1)
    storage = Storage(settings)
    storage.open()
    try:
        own, other = (storage.root / f"job-{uuid4()}" for _ in range(2))
        for directory in (own, other):
            directory.mkdir()
        result, unrelated = (directory / "result.mp4" for directory in (own, other))
        for file in (result, unrelated):
            file.write_bytes(b"test content")
        partial = own / "work.part"
        partial.write_bytes(b"x")

        with pytest.raises(ServiceError) as denied:
            storage.finish(own, unrelated)
        assert denied.value.code == "UNVERIFIED_FILE"
        assert partial.exists() and unrelated.exists()
        storage.finish(own, result)
        assert list(own.iterdir()) == [result]

        manager = JobManager(settings, None, storage)
        job = SimpleNamespace(status="completed", path=result, directory=own, readers=0,
                              file=SimpleNamespace(size_bytes=result.stat().st_size))
        assert manager.acquire_file(job) == result
        assert job.readers == 1
        for invalid in (unrelated, own / ".." / other.name / unrelated.name, own / "result.mp3"):
            job.path = invalid
            with pytest.raises(ServiceError) as unavailable:
                manager.acquire_file(job)
            assert unavailable.value.code == "FILE_UNAVAILABLE" and unavailable.value.status == 410
            assert job.readers == 1
        job.path = result
        result.write_bytes(b"short")
        with pytest.raises(ServiceError) as truncated:
            manager.acquire_file(job)
        assert truncated.value.code == "FILE_UNAVAILABLE"
        assert unrelated.read_bytes() == b"test content"
    finally:
        storage.close()


def test_result_rejects_a_hard_link_to_another_workspace(tmp_path):
    storage = Storage(SimpleNamespace(data_dir=tmp_path))
    own, other = (storage.root / f"job-{uuid4()}" for _ in range(2))
    for directory in (own, other):
        directory.mkdir(parents=True)
    original = other / "result.mp3"
    original.write_bytes(b"owned by another job")
    link = own / "result.mp3"
    link.hardlink_to(original)
    with pytest.raises(ServiceError) as denied:
        storage.finish(own, link)
    assert denied.value.code == "UNVERIFIED_FILE"
    with pytest.raises(RuntimeError, match="arquivo regular e exclusivo"):
        storage.result_info(own, link)
    assert original.read_bytes() == b"owned by another job"


@pytest.mark.parametrize(("name", "expected"), [
    ("CONIN$", "_CONIN$"),
    ("COM¹.txt", "_COM¹.txt"),
    ("LPT² .demo", "_LPT² .demo"),
    ("Aula de Ciências 2", "Aula de Ciências 2"),
    ("origem/pasta\\Relatório: ciências", "origem_pasta_Relatório_ ciências"),
])
def test_download_title_reserves_windows_devices_and_preserves_readable_titles(name, expected):
    assert title(name) == expected


MPEG1 = b"\xff\xfb\x90\x00"
MPEG2 = b"\xff\xf3\x84\x00"
MPEG25 = b"\xff\xe3\x48\x00"


@pytest.mark.parametrize("data", [
    MPEG1, MPEG2, MPEG25,
    b"ID3\x02\x00\x00\x00\x00\x00\x01x" + MPEG1,
    b"ID3\x03\x00\x00\x00\x00\x01\x00" + b"\x00" * 128 + MPEG2,
    b"ID3\x04\x00\x10\x00\x00\x00\x00" + b"3DI\x04\x00\x10\x00\x00\x00\x00" + MPEG25,
])
def test_transcoded_mp3_signature_accepts_audio_frames_and_id3_tags(tmp_path, data):
    candidate = tmp_path / "media"
    candidate.write_bytes(data)
    assert has_mp3_header(candidate)


@pytest.mark.parametrize("data", [
    b"ID3", b"ID3\x04\x00\x00\x00\x00\x80\x00" + MPEG1,
    b"ID3\x04\x00\x00\x7f\x7f\x7f\x7f" + MPEG1, b"unrelated" + MPEG1,
    b"\xff\xeb\x90\x00", b"\xff\xfd\x90\x00", b"\xff\xfb\xfc\x00", MPEG2[:2],
])
def test_transcoded_mp3_signature_rejects_invalid_or_incomplete_headers(tmp_path, data):
    candidate = tmp_path / "misleading.mp3"
    candidate.write_bytes(data)
    assert not has_mp3_header(candidate)


def test_mp3_signature_accepts_the_existing_synthetic_fixture():
    fixture = Path(__file__).resolve().parents[2] / "tests" / "fixtures" / "authorized.mp3"
    assert has_mp3_header(fixture)


def test_http_error_before_response_is_generic_and_keeps_specific_errors(caplog):
    api = create_app()

    @api.get("/check/{identifier}")
    async def unexpected(identifier: str):
        raise RuntimeError(f"private-value: {identifier}")

    @api.get("/quota")
    async def quota():
        raise ServiceError("RATE_LIMIT", "Limite de teste.", 429)

    client = TestClient(api)
    with caplog.at_level(logging.ERROR, logger="edudownloader"):
        response = client.get("/check/sensitive-id?query-only=sensitive-value")
    assert response.status_code == 500
    assert response.headers["cache-control"] == "no-store"
    assert response.json()["error"]["code"] == "INTERNAL_ERROR"
    assert "route=/check/{identifier} error_type=RuntimeError" in caplog.text
    for private in ("private-value", "sensitive-id", "sensitive-value"):
        assert private not in response.text and private not in caplog.text
    limited = client.get("/quota")
    assert limited.status_code == 429 and limited.headers["retry-after"] == "60"
    assert limited.json()["error"]["code"] == "RATE_LIMIT"
    invalid = client.get("/api/v1/jobs/not-a-uuid")
    assert invalid.status_code == 422 and invalid.json()["error"]["code"] == "INVALID_REQUEST"


def test_http_error_after_stream_start_remains_a_transport_failure():
    api = create_app()

    async def interrupted():
        yield b"first bytes"
        raise RuntimeError("interrupted stream")

    @api.get("/stream")
    async def stream():
        return StreamingResponse(interrupted())

    with pytest.raises(RuntimeError, match="interrupted stream"):
        TestClient(api).get("/stream")
