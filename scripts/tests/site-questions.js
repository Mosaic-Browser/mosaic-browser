/**
 * @file
 * The checks of a site's questions, in our prompt: location, camera and
 * microphone, sharing a screen, speakers, notifications, a page's alert,
 * confirm and prompt, Leave site?, sign-ins asked for, protected content (the
 * first puts a web page in front for the rest to ask from). Run by
 * scripts/test.js (its header has how), in the order scripts/tests/index.js
 * lists the files; each is [title, body] or [title, body, { content }].
 */
const { SIGN_IN_PORT, SIGN_IN } = require('./support/common');
const { NAMES } = require('./support/names');

module.exports = [
  [
    // (The questions that follow are asked by the page in front, as a page
    // would: a web page, in a tab of its own, whatever the checks before
    // left in front.)
    "a site's questions: a web page in front to ask them",
    `s.newTopTab();
     s.navigate('example.org');
     await until(() => s.urlOf(s.focusedTab()) === 'https://example.org/' && !s.focusedTab().gtab.hasAttribute('busy'), 20000);`,
  ],
  [
    "a site's question comes up in our prompt, and is answered",
    `await until(() => s.prompt?.shown, 10000);
     const b = s.focusedTab().gtab.linkedBrowser;
     const { SitePermissions } = ChromeUtils.importESModule('resource:///modules/SitePermissions.sys.mjs');
     s.answerPrompt(s.prompt.askId, 'block');
     expect(!s.prompt, 'still up');
     expect(SitePermissions.getForPrincipal(b.contentPrincipal, 'geo', b).state === SitePermissions.BLOCK, 'not blocked');
     SitePermissions.removeFromPrincipal(b.contentPrincipal, 'geo', b);`,
    // (The page in front asks, as a page would.)
    { content: 'navigator.geolocation.getCurrentPosition(() => {}, () => {});' },
  ],
  [
    "a page's prompt(), confirm() and alert() come up in ours over its tab, and the page gets the answer; one from a tab out of sight is answered no at once; Leave site? stays or leaves as answered; a site's own sign-in (HTTP's) is asked in ours, and signs in with what's typed",
    `const url = '` +
      SIGN_IN +
      `/dialogs';
     const done = '` +
      SIGN_IN +
      `/done';
     const tab = s.newTopTab();
     const title = () => tab.gtab.linkedBrowser.contentTitle;
     const doc = () => s.menuView.frame.contentDocument;
     const asked = () => s.menu?.kind === 'dialog' && s.menu.tabId === tab.id;
     // (A moment first: a question takes no answer just as it opens.)
     const answer = async (label) => {
       await until(asked, 5000).catch(() => expect(false, 'not asked in ours: ' + (s.menu?.kind ?? 'nothing') + ', the page says ' + title()));
       await wait(600);
       const button = [...doc().querySelectorAll('.dialog-button')].find((b) => b.textContent === label);
       expect(button, 'no ' + label + ' button: ' + [...doc().querySelectorAll('.dialog-button')].map((b) => b.textContent));
       button.click();
     };
     let other = null;
     // (Firefox asks to be stayed on only after the page's been used: here, at once.)
     Services.prefs.setBoolPref('dom.require_user_interaction_for_beforeunload', false);
     try {
       s.load(tab, url);
       await until(() => s.urlOf(tab) === url && !tab.gtab.hasAttribute('busy'), 15000);
       s.load(tab, url + '#prompt');
       await until(asked, 5000).catch(() => expect(false, 'not asked in ours: ' + (s.menu?.kind ?? 'nothing')));
       expect(doc().querySelector('.dialog-title')?.textContent === '127.0.0.1:` +
      SIGN_IN_PORT +
      ` says', 'not said whose: ' + doc().querySelector('.dialog-title')?.textContent);
       doc().querySelector('.dialog-field input').value = 'typed here';
       await answer('OK');
       await until(() => title() === 'prompt:typed here', 5000).catch(() => expect(false, 'the page didn’t get what was typed: ' + title()));
       s.load(tab, url + '#confirm');
       await answer('Cancel');
       await until(() => title() === 'confirm:false', 5000).catch(() => expect(false, 'the page didn’t get no: ' + title()));
       s.load(tab, url + '#alert');
       await answer('OK');
       await until(() => title() === 'alert:done', 5000).catch(() => expect(false, 'the alert didn’t end: ' + title()));
       // Out of sight: no, at once, nothing shown.
       other = s.newTopTab();
       await until(() => !s.tabShowing(tab));
       s.load(tab, url + '#confirm-hidden');
       await until(() => title() === 'confirm-hidden:false', 5000).catch(() => expect(false, 'not answered no at once: ' + title()));
       expect(!asked(), 'asked for a tab out of sight');
       s.askToClose([other]);
       other = null;
       s.activateGroup(s.groupForTab(tab.id).id);
       await until(() => s.tabShowing(tab));
       // Leave site?: Stay keeps the page; Leave goes on.
       s.load(tab, url + '#leave');
       await until(() => title() === 'leave:armed', 5000);
       s.load(tab, done);
       await answer('Stay');
       await wait(1000);
       expect(s.urlOf(tab).startsWith(url), 'left, though Stay was chosen: ' + s.urlOf(tab));
       s.load(tab, done);
       await answer('Leave');
       await until(() => s.urlOf(tab) === done, 10000).catch(() => expect(false, 'not left, though Leave was chosen: ' + s.urlOf(tab)));
       // A site's own sign-in.
       s.load(tab, '` +
      SIGN_IN +
      `/auth');
       await until(asked, 10000).catch(() => expect(false, 'the site’s sign-in not asked in ours: ' + (s.menu?.kind ?? 'nothing') + ', the page says ' + title()));
       const [user, pass] = [...doc().querySelectorAll('.dialog-field input')];
       expect(user && pass, 'no username and password asked for');
       user.value = 'pb';
       pass.value = 'secret-word';
       await answer('Sign in');
       await until(() => title() === 'auth:ok', 10000).catch(() => expect(false, 'not signed in: ' + title()));
     } finally {
       Services.prefs.clearUserPref('dom.require_user_interaction_for_beforeunload');
       if (asked()) s.closeMenu({ refocus: false });
       if (other && s.tabs.has(other.id)) s.askToClose([other]);
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    "a camera's question: which camera and microphone, listed in our prompt, and the site given them",
    `await until(() => s.prompt?.shown, 10000);
     const tab = s.focusedTab();
     const b = tab.gtab.linkedBrowser;
     const ask = tab.asks.find((a) => a.id === s.prompt.askId);
     expect(ask?.media && ask.kinds.join() === 'camera,microphone', 'asks for ' + ask?.kinds);
     const model = s.promptModel(ask);
     const camera = model.choices.find((c) => c.kind === 'camera');
     const mic = model.choices.find((c) => c.kind === 'microphone');
     expect(camera?.items.length && camera.value && mic?.items.length && mic.value, 'no devices: ' + JSON.stringify(model.choices));
     expect(model.buttons.map((x) => x.label).join() === 'Allow this time,Allow,Block' && model.buttons[0].primary && !model.buttons[1].primary, 'answers (this time first, the one chosen by Enter: S230): ' + model.buttons.map((x) => x.label + (x.primary ? '*' : '')));
     const doc = s.promptView.frame.contentDocument;
     await until(() => doc.querySelector('.device-one, .device'));
     s.answerPrompt(ask.id, 'once', false, { camera: camera.items.at(-1).value, microphone: mic.items.at(-1).value });
     await until(() => /^(got|refused):/.test(b.contentTitle), 10000);
     expect(/video/.test(b.contentTitle) && /audio/.test(b.contentTitle), 'not given: ' + b.contentTitle);
     const { SitePermissions } = ChromeUtils.importESModule('resource:///modules/SitePermissions.sys.mjs');
     // (This time only: Firefox keeps "always ask", not allowed.)
     expect(SitePermissions.getForPrincipal(b.contentPrincipal, 'camera', b).state !== SitePermissions.ALLOW, 'allowed from now on, though only this time');
     for (const name of ['camera', 'microphone']) SitePermissions.removeFromPrincipal(b.contentPrincipal, name, b);
     b.reload();
     await wait(1000);`,
    {
      content:
        "navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then((m) => { document.title = 'got:' + m.getTracks().map((t) => t.kind).join(','); }, (e) => { document.title = 'refused:' + e.name; });",
    },
  ],
  [
    'sharing a screen: our prompt lists the screens and windows, waits for one, warns about the whole screen, and shares the one chosen',
    // (As Firefox asks it, its own lists filled as it does: a page can't ask
    // without a click of its own, and a test has none to give.)
    `const tab = s.focusedTab();
     const b = tab.gtab.linkedBrowser;
     const xul = document;
     let shared = null;
     const options = {
       persistent: true,
       hideClose: true,
       eventCallback(topic) {
         if (topic !== 'showing') return false;
         for (const id of ['webRTC-selectCamera', 'webRTC-selectMicrophone', 'webRTC-selectSpeaker']) xul.getElementById(id).hidden = true;
         xul.getElementById('webRTC-selectWindowOrScreen').hidden = false;
         const list = xul.getElementById('webRTC-selectWindow-menulist');
         const popup = xul.getElementById('webRTC-selectWindow-menupopup');
         while (popup.lastChild) popup.lastChild.remove();
         list.removeAttribute('value');
         const add = (label, value, type, scary) => {
           const item = list.appendItem(label, value);
           item.setAttribute('tooltiptext', label);
           if (type) item.setAttribute('devicetype', type);
           if (value === '-1') item.setAttribute('disabled', true);
           if (scary) item.scary = true;
         };
         add('Select a window or screen', '-1');
         popup.appendChild(xul.createXULElement('menuseparator'));
         add('Entire screen', '0', 'screen', true);
         add('Notes', '1', 'window');
         add('Music', '2', 'window');
         this.mainAction.callback = () => { shared = xul.getElementById('webRTC-selectWindow-menulist').value; };
         return false;
       },
     };
     PopupNotifications.show(b, 'webRTC-shareDevices', 'Allow <> to see your screen?', 'webRTC-shareScreen-notification-icon',
       { label: 'Allow', accessKey: 'A', callback() {} }, [{ label: 'Block', accessKey: 'B', callback() {} }], options);
     await until(() => s.prompt?.shown, 10000);
     const ask = tab.asks.find((a) => a.id === s.prompt.askId);
     expect(ask?.kinds.join() === 'screen', 'asks for ' + ask?.kinds);
     const doc = s.promptView.frame.contentDocument;
     await until(() => doc.body.classList.contains('open') && doc.querySelectorAll('.tile').length === 2);
     const tabs = [...doc.querySelectorAll('.tab')];
     const said = tabs.map((t) => t.dataset.name + t.querySelector('.count').textContent).join();
     expect(said === 'Windows2,Screens1', 'tabs: ' + said);
     expect(doc.body.classList.contains('wide') && s.promptView.getBounds().width > 500, 'not wide enough for pictures');
     const share = doc.querySelector('.choice.primary');
     expect(share.textContent === 'Share' && share.disabled, 'Share with nothing chosen');
     s.answerPrompt(ask.id, 'allow', false, {});
     expect(s.prompt?.askId === ask.id && shared === null, 'shared with nothing chosen');
     tabs.find((t) => t.dataset.name === 'Screens').click();
     doc.querySelector('.tile[data-value="0"]').click();
     expect(!doc.getElementById('warning').hidden && !share.disabled, 'no warning for the whole screen');
     expect(doc.querySelector('.tile[data-value="0"]').getAttribute('aria-checked') === 'true', 'the whole screen not shown chosen');
     tabs.find((t) => t.dataset.name === 'Windows').click();
     doc.querySelector('.tile[data-value="2"]').click();
     expect(doc.getElementById('warning').hidden, 'warned for a window');
     await wait(700);
     share.click();
     await until(() => shared !== null, 5000);
     expect(shared === '2', 'shared ' + shared);
     await until(() => !s.prompt);`,
  ],
  [
    "a screen question whose list can't be read is never allowed: Share stays off, and nothing's shared",
    `const tab = s.focusedTab();
     const b = tab.gtab.linkedBrowser;
     let shared = false;
     let unanswered = false;
     PopupNotifications.show(b, 'webRTC-shareDevices', 'Allow <> to see your screen?', 'webRTC-shareScreen-notification-icon',
       { label: 'Allow', accessKey: 'A', callback() { shared = true; } }, [{ label: 'Block', accessKey: 'B', callback() {} }], {
         persistent: true,
         hideClose: true,
         eventCallback(topic, reason, withoutAnswer) {
           if (topic === 'removed' && withoutAnswer) unanswered = true;
           if (topic === 'showing') throw new Error('the lists could not be filled');
           return false;
         },
       });
     await until(() => s.prompt?.shown, 10000);
     const ask = tab.asks.find((a) => a.id === s.prompt.askId);
     const model = s.promptModel(ask);
     expect(ask.kinds.join() === 'screen' && !model.choices.length, 'listed: ' + JSON.stringify(model.choices));
     expect(model.buttons[0].label === 'Share' && model.buttons[0].needs.includes('screen'), 'Share does not wait');
     s.answerPrompt(ask.id, 'allow', false, { screen: '0' });
     expect(!shared && s.prompt?.askId === ask.id, 'shared with nothing listed');
     s.answerPrompt(ask.id, 'dismiss');
     expect(!shared && unanswered, 'not just turned down');
     await until(() => !s.prompt);`,
  ],
  [
    'choosing speakers: our prompt lists them, the default chosen, and the one picked is the answer; "not now" just turns the site down',
    `const tab = s.focusedTab();
     const b = tab.gtab.linkedBrowser;
     const xul = document;
     const asked = (onRemoved) => {
       const result = { chosen: null, removedUnanswered: false };
       PopupNotifications.show(b, 'webRTC-shareDevices', 'Allow <> to use other speakers?', 'webRTC-shareSpeaker-notification-icon',
         { label: 'Allow', accessKey: 'A', callback() {} }, [{ label: 'Not now', accessKey: 'N', callback() {} }, { label: 'Always block', accessKey: 'B', callback() {} }], {
           persistent: true,
           hideClose: true,
           eventCallback(topic, other, unanswered) {
             if (topic === 'removed' && unanswered) result.removedUnanswered = true;
             if (topic !== 'showing') return false;
             for (const id of ['webRTC-selectCamera', 'webRTC-selectMicrophone', 'webRTC-selectWindowOrScreen']) xul.getElementById(id).hidden = true;
             xul.getElementById('webRTC-selectSpeaker').hidden = false;
             const list = xul.getElementById('webRTC-selectSpeaker-richlistbox');
             while (list.lastChild) list.lastChild.remove();
             for (const [label, value] of [['Speakers', '0'], ['Headphones', '1']]) list.appendItem(label, value).setAttribute('tooltiptext', label);
             list.selectedIndex = 1;
             this.mainAction.callback = () => { result.chosen = list.value; };
             return false;
           },
         });
       return result;
     };
     const first = asked();
     await until(() => s.prompt?.shown, 10000);
     let ask = tab.asks.find((a) => a.id === s.prompt.askId);
     const model = s.promptModel(ask);
     const speaker = model.choices.find((c) => c.kind === 'speaker');
     expect(ask.kinds.join() === 'speaker' && speaker?.items.map((i) => i.label).join() === 'Speakers,Headphones' && speaker.value === '1', 'listed: ' + JSON.stringify(model.choices));
     s.answerPrompt(ask.id, 'allow', false, { speaker: '0' });
     expect(first.chosen === '0', 'chose ' + first.chosen);
     await until(() => !s.prompt);
     const second = asked();
     await until(() => s.prompt?.shown, 10000);
     ask = tab.asks.find((a) => a.id === s.prompt.askId);
     s.answerPrompt(ask.id, 'dismiss');
     expect(second.removedUnanswered && second.chosen === null, 'not just turned down');
     await until(() => !s.prompt);`,
  ],
  [
    "while a screen is shared, our bar (not Firefox's): what's shared and with whom, the whole screen in red; a window; gone once sharing stops",
    // (Sharing as Firefox's tracker has it while a site shares: a page can't
    // start without a click of its own.)
    `const { webrtcUI } = ChromeUtils.importESModule('resource:///modules/webrtcUI.sys.mjs');
     const b = s.focusedTab().gtab.linkedBrowser;
     const MM = Ci.nsIMediaManagerService;
     const key = b.browsingContext;
     const fake = { topBrowsingContext: b.browsingContext, state: { screen: MM.STATE_CAPTURE_ENABLED, documentURI: 'https://meet.example.com/abc', devices: [{ scary: true }] } };
     const findBar = () => Services.wm.getMostRecentWindow('Browser:WebRTCGlobalIndicator');
     webrtcUI._streams.push(fake);
     webrtcUI.perTabIndicators.set(key, { showScreenSharingIndicator: 'Screen' });
     webrtcUI.updateGlobalIndicator();
     let bar = null;
     try {
       await until(() => (bar = findBar()) && bar.document.readyState === 'complete' && bar.document.getElementById('bar') && bar.document.getElementById('site').textContent, 10000);
       const doc = bar.document;
       const text = (id) => doc.getElementById(id).textContent;
       expect(text('title') === 'Sharing your screen' && text('site') === 'with meet.example.com', 'says: ' + text('title') + ' / ' + text('site'));
       expect(doc.documentElement.classList.contains('scary') && !doc.getElementById('stop-sharing').hidden, 'the whole screen not in red, or no Stop sharing');
       fake.state = { window: MM.STATE_CAPTURE_ENABLED, documentURI: 'https://meet.example.com/abc', devices: [{ scary: false }] };
       webrtcUI.perTabIndicators.set(key, { showScreenSharingIndicator: 'Window' });
       webrtcUI.updateGlobalIndicator();
       expect(text('title') === 'Sharing a window' && !doc.documentElement.classList.contains('scary'), 'a window: ' + text('title'));
     } finally {
       webrtcUI._streams.splice(webrtcUI._streams.indexOf(fake), 1);
       webrtcUI.perTabIndicators.delete(key);
       webrtcUI.updateGlobalIndicator();
     }
     await until(() => !findBar(), 5000);`,
  ],
  [
    'audit 2026-11-13, what the window asks and goes to: a camera’s question from a page the tab has since left is refused, never asked under the new page’s name; an engine’s suggestion picked with the arrow keys is searched for; the warning page goes on only to a web address; "constructor" is no security level',
    `const { Mosaic } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Mosaic.sys.mjs');
     const tab = s.newTopTab({ userContextId: 0 });
     const load = s.load;
     const urlOf = s.urlOf;
     const failedWas = [tab.failedUrl, tab.failedThreat];
     try {
       s.load(tab, '${SIGN_IN}/');
       await until(() => s.urlOf(tab).startsWith('${SIGN_IN}') && !tab.gtab.hasAttribute('busy'), 15000);
       // The question's from another site's page than the one showing.
       let shown = 0;
       let blocked = 0;
       const asks = tab.asks.length;
       const answer = s.takeQuestion(() => (shown++, {}), [tab.gtab.linkedBrowser, 'webRTC-shareDevices', 'Allow <> to use your camera?', 'webRTC-shareDevices-notification-icon',
         { label: 'Allow', accessKey: 'A', callback() {} }, [{ label: 'Block', accessKey: 'B', callback() { blocked++; } }], { name: 'elsewhere.example' }]);
       expect(answer === null && !shown && blocked === 1 && tab.asks.length === asks, 'a question from a page that’s gone was asked: ' + JSON.stringify({ shown, blocked, asks: tab.asks.length - asks }));
       // A suggestion picked with the keys, then Enter.
       let went = null;
       s.load = (t, url) => (went = url);
       s.suggestions = { items: [{ kind: 'typed', text: 'evil' }, { kind: 'search', text: 'evil.example', title: 'evil.example', remote: true }], view: s.shellView, hidden: false, selected: 1 };
       s.navigate('evil.example', tab);
       expect(went && /^https:/.test(went) && !/^https:\\/\\/evil[.]example/.test(went) && went.includes('evil.example'), 'an engine’s suggestion picked with the keys gone to as an address: ' + went);
       went = null;
       s.suggestions = { items: [{ kind: 'typed', text: 'example.com' }, { kind: 'search', text: 'evil.example', title: 'evil.example', remote: true }], view: s.shellView, hidden: false, selected: 0 };
       s.navigate('example.com', tab);
       expect(went === 'https://example.com', 'an address typed, with none picked, not gone to: ' + went);
       s.suggestions = null;
       // The warning page's Continue, for an address that isn't a web page's.
       went = null;
       s.urlOf = (t) => (t === tab ? Mosaic.BLOCKED_URL + '?url=x&threat=http' : urlOf.call(s, t));
       tab.failedUrl = 'file:///C:/Windows/win.ini';
       tab.failedThreat = 'http';
       s.leaveWarning(tab, 'proceed');
       expect(went === null, 'the warning page went on to ' + went);
       expect(Mosaic.settings.applySecurityLevel('constructor') === false && Mosaic.settings.applySecurityLevel('__proto__') === false, 'a name every object has taken for a security level');
     } finally {
       s.load = load;
       s.urlOf = urlOf;
       s.suggestions = null;
       [tab.failedUrl, tab.failedThreat] = failedWas;
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }`,
  ],
  [
    'medium: Cross-site sign-in: the page is hidden while asked and shown again after',
    `const { PromptUtils } = ChromeUtils.importESModule('resource://gre/modules/PromptUtils.sys.mjs');
     const tab = s.focusedTab();
     const browser = tab.gtab.linkedBrowser;
     const bag = PromptUtils.objectToPropBag({ promptType: 'promptUserAndPass', text: 'x', authOrigin: 'evil.example', user: '', pass: '' });
     let opened = null;
     try {
     opened = s.openTabDialog(browser, 'chrome://global/content/commonDialog.xhtml', bag, { hideContent: true });
     expect(opened, 'not taken as ours');
     expect(browser.style.visibility === 'hidden', 'page not hidden');
     const dialog = tab.dialogs?.[0];
     expect(dialog, 'not queued');
     expect(!/It says/.test(dialog.model().text), 'realm shown');
     s.finishDialog(tab, dialog, null);
     await opened.closedPromise;
     await wait(50);
     expect(browser.style.visibility === '', 'page not shown again');
     } finally {
     for (const d of [...(tab.dialogs ?? [])]) s.finishDialog(tab, d, null);
     browser.style.removeProperty('visibility');
     }`,
  ],
  [
    "medium: Site question: a delegated frame is named, and Allow without a remember choice isn't kept",
    `await until(() => !s.prompt, 5000);
     const tab = s.focusedTab();
     const got = [];
     const ask = { id: 987001, kinds: ['location'], site: 'news.example', other: 'tracker.example', once: false, media: false, choices: null, mainAction: { callback: (st) => got.push(st.checkboxChecked) }, secondaryActions: [{ callback: () => {} }], notification: null };
     try {
     const title = s.promptModel(ask).title;
     expect(title.includes('news.example') && title.includes('tracker.example'), 'not both named: ' + title);
     tab.asks.push(ask);
     s.prompt = { tabId: tab.id, askId: ask.id, height: 0, shown: false };
     s.answerPrompt(ask.id, 'allow');
     expect(got.length === 1 && got[0] === false, 'kept from now on: ' + JSON.stringify(got));
     } finally {
     tab.asks = tab.asks.filter((a) => a !== ask);
     if (s.prompt?.askId === ask.id) s.prompt = null;
     }`,
  ],
  [
    "medium: Prompt: clicks too soon don't answer it and put the wait off",
    `await until(() => !s.prompt, 5000);
     const view = s.promptView;
     const doc = view.frame.contentDocument;
     const chosen = [];
     s.handlePromptMessage = (type, arg) => { if (type === 'choose') chosen.push(arg); };
     // (By a clock of the check's own: by the computer's, a click a moment late on a busy one is no longer too soon.)
     const clock = doc.defaultView.Date;
     const real = clock.now;
     let now = real.call(clock);
     clock.now = () => now;
     try {
     view.webContents.send('prompt:show', { id: 987002, title: 'Test wants to', lines: [], buttons: [{ id: 'allow', label: 'Allow', primary: true }], close: true });
     const button = await until(() => doc.querySelector('.choice.primary'), 5000);
     view.webContents.send('prompt:reveal');
     await until(() => doc.body.classList.contains('open'), 5000);
     const inactive = doc.documentElement.matches(':-moz-window-inactive');
     button.click();
     now += 300;
     button.click();
     now += 350;
     button.click();
     // (An answer reaches the window a moment after the click.)
     await wait(200);
     expect(chosen.length === 0, 'answered too soon');
     now += 750;
     button.click();
     await until(() => chosen.length, inactive ? 1000 : 10000).catch(() => {});
     if (inactive) expect(chosen.length === 0, 'answered in an inactive window');
     else expect(chosen.length === 1 && chosen[0].choice === 'allow', 'not answered once it waited: ' + JSON.stringify(chosen));
     } finally {
     clock.now = real;
     delete s.handlePromptMessage;
     view.webContents.send('prompt:hide');
     view.setVisible(false);
     }`,
  ],
  [
    "medium: permissions: Block on a question Firefox offered no remember checkbox for (a frame of another site's, a private window) blocks this time only; with one, from now on",
    `const tab = s.focusedTab();
     const got = [];
     const ask = (id, once) => ({ id, kinds: ['geo'], site: 'example.com', other: null, once, media: false, choices: null, mainAction: { callback: () => got.push('allow') }, secondaryActions: [{ callback: (st) => got.push(id + ':' + st.checkboxChecked) }], notification: null });
     try {
     for (const [id, once] of [[990101, false], [990102, true]]) {
     tab.asks.push(ask(id, once));
     s.prompt = { tabId: tab.id, askId: id, height: 0, shown: false, width: 300 };
     s.answerPrompt(id, 'block');
     }
     expect(got.join() === '990101:false,990102:true', 'Block kept from now on where Firefox would not, or not where it would: ' + got.join());
     } finally {
     tab.asks = tab.asks.filter((a) => a.id !== 990101 && a.id !== 990102);
     s.prompt = null;
     s.updatePrompt();
     }`,
  ],
  [
    "medium: leaving: a private tab's 'Don't ask again' in its 'Leave site?' is its sandbox's alone, not every tab's",
    `const { Sites } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sites.sys.mjs');
     const { Sandboxes } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Sandboxes.sys.mjs');
     const { Store } = ChromeUtils.importESModule('chrome://mosaic/content/modules/Store.sys.mjs');
     const site = 'leave-own.pb-test';
     const box = 990013;
     const fake = (id) => ({ gtab: { userContextId: id, linkedBrowser: { currentURI: Services.io.newURI('https://' + site + '/') } } });
     Sandboxes.live.set(box, { userContextId: box, number: 96, private: true });
     try {
       let answered = null;
       const dialog = s.leaveDialog(fake(box), (r) => (answered = r));
       expect(dialog, 'not asked in the private tab');
       dialog.answer({ quiet: true, button: 'leave' });
       expect(answered?.ok === true, 'not left');
       expect(Sites.leavesQuietly(site, { userContextId: box, privateBrowsingId: 0 }), 'not kept for the private tab');
       expect(!Sites.leavesQuietly(site) && !Store.instance.getSetting('leaveQuietlySites', []).includes(site), 'written to the profile-wide list');
       let quiet = null;
       expect(s.leaveDialog(fake(box), (r) => (quiet = r)) === null && quiet?.ok === true, 'asked again in the private tab');
       expect(s.leaveDialog(fake(0), () => {}) !== null, 'not asked in a normal tab');
     } finally {
       Sites.setLeavesQuietly(site, false);
       Sandboxes.live.delete(box);
       Sandboxes.changed();
     }`,
  ],
  [
    "audit: low: links to apps: a second question from a tab isn't queued, and one waiting in a closed tab is answered no",
    `const bag = () => {
     const b = Cc['@mozilla.org/hash-property-bag;1'].createInstance(Ci.nsIWritablePropertyBag);
     b.setProperty('granted', true);
     return b;
     };
     const tab = s.newTopTab();
     let first = false;
     let second = false;
     const one = { outArgs: bag(), handler: { type: 'pbtestapp' } };
     const two = { outArgs: bag(), handler: { type: 'pbtestapp' } };
     try {
     s.askToOpen(tab, one, () => (first = true));
     s.askToOpen(tab, two, () => (second = true));
     expect(second && two.outArgs.getProperty('granted') === false, 'a second question from the tab queued');
     expect(!first && tab.asks.filter((a) => a.app).length === 1, 'the first not waiting');
     } finally {
     s.askToClose([tab]);
     }
     await until(() => first, 5000).catch(() => expect(false, 'a question in a closed tab never answered'));
     expect(one.outArgs.getProperty('granted') === false, 'answered yes as its tab closed');`,
  ],
  [
    'links to apps: a magnet link clicked is another app’s, as any other link to one, from a normal tab and a private one: asked about in our question, the page left where it is, nothing opened unless it’s allowed; from the private one, with what a torrent program gives away',
    `const handlers = Cc['@mozilla.org/uriloader/handler-service;1'].getService(Ci.nsIHandlerService);
     const protocols = Cc['@mozilla.org/uriloader/external-protocol-service;1'].getService(Ci.nsIExternalProtocolService);
     // (An app for them, whatever this computer has: a site of the test's own, never opened here.)
     const had = handlers.exists(protocols.getProtocolHandlerInfo('magnet'));
     const app = Cc['@mozilla.org/uriloader/web-handler-app;1'].createInstance(Ci.nsIWebHandlerApp);
     app.name = 'pb-magnets';
     app.uriTemplate = '${SIGN_IN}/pb-magnets?%s';
     const info = protocols.getProtocolHandlerInfo('magnet');
     info.preferredApplicationHandler = app;
     info.preferredAction = Ci.nsIHandlerInfo.useHelperApp;
     info.alwaysAskBeforeHandling = false;
     if (!had) handlers.store(info);
     const opened = [];
     try {
       for (const action of ['new-tab', 'new-private-tab']) {
         s.runNewTabAction(action);
         const tab = s.focusedTab();
         opened.push(tab);
         s.load(tab, '${SIGN_IN}/magnet');
         await until(() => !tab.gtab.hasAttribute('busy') && s.urlOf(tab).endsWith('/magnet'), 15000);
         await wait(500);
         const pane = s.geometry.panes.find((p) => p.id === s.activeGroup().layout.focusedPaneId) ?? s.geometry.panes[0];
         const tabs = s.tabs.size;
         for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, pane.rect.x + 40, pane.rect.y + 20, { button: 0, clickCount: 1 });
         await until(() => tab.asks.some((a) => a.app?.scheme === 'magnet'), 10000).catch(() => expect(false, action + ': not asked: ' + JSON.stringify(tab.asks.map((a) => a.kinds)) + ' ' + s.menu?.kind));
         await until(() => s.prompt?.tabId === tab.id && s.prompt.shown, 5000).catch(() => expect(false, action + ': the question isn’t shown'));
         const said = s.promptView.frame.contentDocument.getElementById('panel').textContent;
         expect(said.includes('everyone sharing the torrent can see your IP address') === (action === 'new-private-tab'), action + ': what’s said: ' + said);
         s.answerPrompt(s.prompt.askId, 'dismiss');
         await until(() => !tab.asks.length, 5000);
         await wait(300);
         expect(s.urlOf(tab).endsWith('/magnet') && s.tabs.size === tabs, action + ': the page went, or a tab opened: ' + s.urlOf(tab) + ' ' + (s.tabs.size - tabs));
       }
     } finally {
       if (!had) handlers.remove(info);
       for (const t of opened) if (s.tabs.has(t.id)) s.askToClose([t]);
     }`,
  ],
  [
    'links to apps: a magnet link clicked with no app here that opens them, which Firefox says nothing of: that it takes a torrent program is said over the page, once for a click, which stays as it was; not for a page that took the click itself, nor for another link; with an app for them, only the question',
    `const handlers = Cc['@mozilla.org/uriloader/handler-service;1'].getService(Ci.nsIHandlerService);
     const protocols = Cc['@mozilla.org/uriloader/external-protocol-service;1'].getService(Ci.nsIExternalProtocolService);
     s.runNewTabAction('new-tab');
     const tab = s.focusedTab();
     const { MosaicPageParent } = ChromeUtils.importESModule('resource://mosaic/actors/MosaicPageParent.sys.mjs');
     const receive = MosaicPageParent.prototype.receiveMessage;
     const real = MosaicPageParent.hasMagnetApp;
     let clicks = 0;
     const press = async () => {
       const pane = s.geometry.panes.find((p) => p.id === s.activeGroup().layout.focusedPaneId) ?? s.geometry.panes[0];
       for (const type of ['mousedown', 'mouseup']) window.synthesizeMouseEvent(type, pane.rect.x + 40, pane.rect.y + 20, { button: 0, clickCount: 1 });
     };
     const load = async (page) => {
       s.load(tab, '${SIGN_IN}/' + page);
       await until(() => !tab.gtab.hasAttribute('busy') && s.urlOf(tab).endsWith('/' + page), 15000);
       await wait(500);
     };
     try {
       // (Whatever this computer has: none, as far as our code is told.)
       MosaicPageParent.hasMagnetApp = () => false;
       MosaicPageParent.prototype.receiveMessage = function (message) {
         if (message.name === 'MosaicPage:MagnetLink') clicks++;
         return receive.call(this, message);
       };
       await load('magnet');
       await press();
       await until(() => s.menu?.kind === 'ask' && s.menu.about === 'magnet-no-app', 5000).catch(() => expect(false, 'nothing said (' + clicks + ' clicks told): ' + s.menu?.kind));
       const said = s.menuView.frame.contentDocument.body.textContent;
       expect(said.includes('No app here opens magnet links') && said.includes('torrent program'), 'what’s said: ' + said);
       expect(clicks === 1 && s.urlOf(tab).endsWith('/magnet'), 'told ' + clicks + ' times, or the page went: ' + s.urlOf(tab));
       s.runAskAction('ok', '{}');
       for (const a of [...tab.asks]) s.dropAsk(tab, a);
       await until(() => !s.menu, 5000);
       // The page's own click, and another link.
       await load('magnet?taken');
       await press();
       await load('magnet?other');
       await press();
       await wait(1000);
       expect(clicks === 1 && s.menu?.about !== 'magnet-no-app', 'said for a click the page took, or another link: ' + clicks);
       // With an app for them, nothing of it.
       MosaicPageParent.hasMagnetApp = () => true;
       await load('magnet');
       await press();
       await until(() => clicks === 2, 5000);
       await wait(500);
       expect(s.menu?.about !== 'magnet-no-app', 'said though an app opens them');
     } finally {
       MosaicPageParent.hasMagnetApp = real;
       MosaicPageParent.prototype.receiveMessage = receive;
       if (s.menu) s.closeMenu({ refocus: false });
       if (s.tabs.has(tab.id)) s.askToClose([tab]);
     }
     // What it goes by: Firefox's own word on it, an app set for them and gone again.
     const info = protocols.getProtocolHandlerInfo('magnet');
     if (!handlers.exists(info) && !protocols.externalProtocolHandlerExists('magnet')) {
       const app = Cc['@mozilla.org/uriloader/web-handler-app;1'].createInstance(Ci.nsIWebHandlerApp);
       app.name = 'pb-magnets';
       app.uriTemplate = '${SIGN_IN}/pb-magnets?%s';
       info.preferredApplicationHandler = app;
       info.possibleApplicationHandlers.appendElement(app);
       info.preferredAction = Ci.nsIHandlerInfo.useHelperApp;
       info.alwaysAskBeforeHandling = false;
       handlers.store(info);
       try {
         expect(MosaicPageParent.hasMagnetApp(), 'no app for them, with a site set to open them');
       } finally {
         handlers.remove(info);
       }
     }`,
  ],
  [
    "audit: a page's dialog that arrives while a menu is open comes up once the menu is put away",
    `const tab = s.focusedTab();
     const dialog = { model: () => ({ title: 'Waiting', text: 'Behind a menu.', buttons: [{ id: 'ok', label: 'OK', primary: true }] }), answer: () => {} };
     try {
     s.openTabMenu({ tabId: tab.id }, { x: 200, y: 120 });
     await until(() => s.menu?.kind === 'tab');
     s.queueDialog(tab, dialog);
     await wait(400);
     expect(s.menu?.kind === 'tab', 'the menu was taken away: ' + s.menu?.kind);
     s.closeMenu({ refocus: false });
     await until(() => s.menu?.kind === 'dialog' && s.menu.dialog === dialog, 3000).catch(() => expect(false, 'the dialog stayed hidden once the menu went'));
     } finally {
     s.finishDialog(tab, dialog, null, { aborted: true });
     if (s.menu) s.closeMenu({ refocus: false });
     }`,
  ],
  [
    'names: in a site’s question, a camera’s, a microphone’s or a window’s too long keeps its beginning whichever way it’s written and the interface runs, a short one is at its start, one alone under the words above it; a screen’s, our own words, runs the interface’s way',
    `${NAMES}
     await until(() => !s.prompt, 5000);
     const view = s.promptView;
     const doc = view.frame.contentDocument;
     s.handlePromptMessage = () => {}; // (its own height told, for a question that isn’t the window’s)
     let id = 987010;
     const show = async (width, lines, choices) => {
       view.setBounds({ x: 200, y: 60, width, height: 600 });
       view.webContents.send('prompt:show', { id: ++id, wide: width > 500, title: 'Names test ' + id, lines, choices, buttons: [{ id: 'allow', label: 'Allow', primary: true }], close: true });
       await until(() => doc.getElementById('panel').textContent.includes('Names test ' + id), 5000);
       view.webContents.send('prompt:reveal');
     };
     try {
       view.setVisible(true);
       for (const written of ['ltr', 'rtl']) {
         await show(
           440,
           [{ kind: 'camera', icon: 'camera', text: 'Your camera' }, { kind: 'microphone', icon: 'microphone', text: 'Your microphone' }, { kind: 'speaker', icon: 'speaker', text: 'Your speakers' }],
           [{ kind: 'camera', items: FOUR.map((label, i) => ({ value: 'c' + i, label })), value: 'c0' }, { kind: 'microphone', items: [{ value: 'm', label: LONG[written] }], value: 'm' }, { kind: 'speaker', items: [{ value: 's', label: SHORT[written] }], value: 's' }],
         );
         await bothWays(doc, async (way) => {
           await keepsNames('the cameras', doc, '.device .name');
           await keepsNames('the one microphone', doc, '.device-one .name', [LONG[written]]);
           await keepsNames('the one speaker', doc, '.device-one .name', [SHORT[written]]);
           for (const one of doc.querySelectorAll('.device-one')) {
             const range = doc.createRange();
             range.selectNodeContents(one.parentElement.querySelector('.want').lastChild);
             const [words, name] = [range.getBoundingClientRect(), one.querySelector('.name').getBoundingClientRect()];
             const off = way === 'rtl' ? words.right - name.right : name.left - words.left;
             expect(Math.abs(off) < 2, 'one device, ' + way + ', isn’t under the words above it: ' + Math.round(off));
           }
         });
       }
       await show(600, [{ kind: 'screen', icon: 'screen', text: 'Your screen' }], [{ kind: 'screen', items: [...FOUR.map((label, i) => ({ value: 'w' + i, label, type: 'window' })), { value: '0', label: 'Entire screen', type: 'screen' }], value: '' }]);
       await bothWays(doc, () => keepsNames('the windows', doc, '.tile .name'));
       [...doc.querySelectorAll('.tab')].find((el) => el.dataset.name === 'Screens').click();
       const screen = [...doc.querySelectorAll('.tile .name')].find((el) => el.textContent === 'Entire screen');
       expect(screen && !screen.dir, 'a screen’s name runs its own way, or isn’t there');
     } finally {
       delete s.handlePromptMessage;
       view.webContents.send('prompt:hide');
       view.setVisible(false);
     }`,
  ],
];
