const test = require('node:test');
const assert = require('node:assert/strict');
const { harness, findAll, textContent } = require('./helpers/mobileHarness.cjs');

test('FormatChoiceScreen renders header with title, back button and logo', () => {
  const app = harness('src/screens/FormatChoiceScreen.js');
  let backs = 0;
  const tree = app.render({ navigation: { goBack: () => { backs += 1; } } });

  const headers = findAll(tree, 'Header');
  assert.equal(headers.length, 1);
  assert.equal(headers[0].props.title, 'Escolha de formato');
  headers[0].props.onBack();
  assert.equal(backs, 1);
  assert.ok(headers[0].props.backIcon.endsWith('back-icon.png'));
  assert.ok(headers[0].props.logo.endsWith('logo-converter.png'));
});

test('FormatChoiceScreen uses real route metadata and informs that audio processing is pending', () => {
  const app = harness('src/screens/FormatChoiceScreen.js');
  const route = { params: { videoName: 'aula.mp4', videoDetails: '03:42 • 42,5 MB' } };
  const navigation = { navigate: name => assert.fail(`Unexpected route: ${name}`) };
  const tree = app.render({ navigation, route });

  const text = textContent(tree);
  assert.ok(text.includes('ARQUIVO SELECIONADO'));
  assert.ok(text.includes('aula.mp4'));
  assert.ok(text.includes('03:42 • 42,5 MB'));
  assert.ok(text.includes('QUALIDADE DO ÁUDIO'));
  assert.ok(text.includes('128 kbps'));
  assert.ok(text.includes('192 kbps'));
  assert.ok(text.includes('320 kbps'));

  // Radios
  const radios = findAll(tree, 'Pressable').filter(p => p.props.accessibilityRole === 'radio');
  assert.equal(radios.length, 3);
  assert.equal(radios[1].props.accessibilityState.checked, true);
  assert.equal(radios[0].props.accessibilityState.checked, false);
  assert.equal(radios[2].props.accessibilityState.checked, false);

  // Convert button
  const convertBtn = findAll(tree, 'Pressable').find(p => p.props.accessibilityLabel === 'Converter para áudio');
  assert.ok(convertBtn);
  assert.equal(app.alerts.length, 0);
  convertBtn.props.onPress();
  assert.equal(app.alerts.length, 1);
  assert.match(app.alerts[0][0], /galeria em desenvolvimento/);
  assert.ok(app.alerts[0][1].includes('192 kbps'));
  assert.match(app.alerts[0][1], /extração de áudio ainda não está disponível/);
  radios[2].props.onPress();
  const updated = findAll(app.render({ navigation, route }), 'Pressable');
  assert.deepEqual(updated.filter(node => node.props.accessibilityRole === 'radio')
    .map(node => node.props.accessibilityState.checked), [false, false, true]);
  updated.find(node => node.props.accessibilityLabel === 'Converter para áudio').props.onPress();
  assert.match(app.alerts[1][1], /320 kbps.*não está disponível/);

  // No bottom navigation on stack screen
  assert.equal(findAll(tree, 'BottomNavigation').length, 0);
});

test('Direct format route without gallery data has no sample file or conversion action', () => {
  const app = harness('src/screens/FormatChoiceScreen.js');
  const tree = app.render();
  assert.match(textContent(tree), /Nenhum vídeo selecionado/);
  assert.doesNotMatch(textContent(tree), /\.mp4|42[.,]5 MB/);
  const action = findAll(tree, 'Pressable').find(node => node.props.accessibilityRole === 'button');
  assert.equal(action.props.disabled, true);
  action.props.onPress();
  assert.equal(app.alerts.length, 0);
});

test('Home opens the gallery preview and choosing a format shows the notice without starting a conversion', async () => {
  const results = [
    { canceled: false, assets: [{ type: 'video', uri: 'file:///aula.mov', fileName: 'aula.mov', duration: 3723000, fileSize: 2048 }] },
    { canceled: true },
    new Error('permission denied'),
  ];
  const app = harness('src/screens/ConvertGalleryVideoScreen.js', {
    imagePicker: { async launchImageLibraryAsync() {
      const result = results.shift();
      if (result instanceof Error) throw result;
      return result;
    } },
  });
  const routes = [];
  let backs = 0;
  const navigation = {
    navigate: (name, params) => routes.push([name, { ...params }]),
    replace: name => assert.fail(`Unexpected replacement: ${name}`),
    goBack: () => { backs += 1; },
  };
  const home = harness('src/screens/HomeScreen.js');
  const preview = findAll(home.render({ navigation }), 'Card').find(card => card.props.accessibilityLabel.includes('Prévia'));
  preview.props.onPress();
  const findButton = title => findAll(app.render({ navigation }), 'Button').find(button => button.props.title === title);
  assert.equal(findButton('Continuar').props.disabled, true);
  await findButton('Abrir galeria').props.onPress();
  assert.equal(findButton('Continuar').props.disabled, false);
  findButton('Continuar').props.onPress();
  await findButton('Abrir galeria').props.onPress();
  assert.equal(findButton('Continuar').props.disabled, false);
  await findButton('Abrir galeria').props.onPress();
  assert.equal(app.alerts[0][0], 'Não foi possível abrir a galeria');
  const choice = harness('src/screens/FormatChoiceScreen.js');
  const format = choice.render({ navigation, route: { params: routes[1][1] } });
  findAll(format, 'Pressable').find(p => p.props.accessibilityLabel === 'Converter para áudio').props.onPress();
  assert.match(choice.alerts[0][1], /extração de áudio ainda não está disponível/);
  assert.deepEqual(routes, [
    ['ConvertGalleryVideo', {}],
    ['FormatChoice', { videoName: 'aula.mov', videoDetails: '1:02:03 • 2 KB' }],
  ]);
  findAll(format, 'Header')[0].props.onBack();
  findAll(app.render({ navigation }), 'Header')[0].props.onBack();
  assert.equal(backs, 2);
});

test('Legacy conversion routes ignore progress, invented output and file callbacks', () => {
  let backs = 0;
  const action = () => assert.fail('Invoked an action for an unavailable conversion');
  const navigation = { navigate: action, replace: action, goBack: () => { backs += 1; } };
  const props = {
    navigation, route: { params: { progress: 100, fileName: 'inventado.mp3', fileDetails: '4.1 MB' } },
    progress: 100, onComplete: action, onDownload: action, onOpenFile: action,
  };
  for (const step of ['Progress', 'Complete']) {
    const app = harness(`src/screens/Conversion${step}Screen.js`);
    const root = app.render(props);
    const tree = typeof root.type === 'function' ? root.type(root.props) : root;
    assert.match(textContent(tree), /extração de áudio ainda não está disponível/);
    assert.doesNotMatch(textContent(tree), /100%|inventado\.mp3|4\.1 MB|sucesso/i);
    assert.equal(findAll(tree, 'Button').length, 0);
    assert.equal(findAll(tree, 'ProgressBar').length, 0);
    findAll(tree, 'Header')[0].props.onBack();
  }
  assert.equal(backs, 2);
});
