// The second tap of a double tap must not answer the next question or press what appears under the finger.
(function (options) {
  var last = null;
  document.addEventListener('click', function (e) {
    if (!e.isTrusted || !e.detail) return; // keyboard and scripts
    var quick = last && e.timeStamp - last.time < 400 && Math.abs(e.clientX - last.x) < 30 && Math.abs(e.clientY - last.y) < 30;
    if (quick && (e.target !== last.target || e.target.closest(options))) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    last = { time: e.timeStamp, x: e.clientX, y: e.clientY, target: e.target };
  }, true);
})('#optionsContainer button');
// Soul age test. Answers and results stay on this page: they are never put in a link or an event.
(() => {
    'use strict';
    const $ = id => document.getElementById(id);
    const TOTAL = 12;
    const URL_NEUTRAL = 'https://dopabrain.com/soul-age/';
    const LETTERS = ['a', 'b', 'c', 'd']; // worth 1 to 4 points
    const TIERS = [
        { key: 'infant', from: 12, to: 23, min: 100, max: 500 },
        { key: 'young', from: 24, to: 28, min: 1000, max: 3000 },
        { key: 'mature', from: 29, to: 32, min: 5000, max: 10000 },
        { key: 'old', from: 33, to: 36, min: 15000, max: 35000 },
        { key: 'transcendent', from: 37, to: 48, min: 50000, max: 100000 }
    ];
    // Order of the choices on screen, mixed so that the points cannot be read off.
    // Each of the four choices is in each place three times.
    const ORDERS = [
        [2, 0, 3, 1], [1, 3, 0, 2], [3, 1, 2, 0], [0, 2, 1, 3],
        [1, 3, 2, 0], [3, 0, 1, 2], [0, 2, 3, 1], [2, 1, 0, 3],
        [3, 2, 0, 1], [1, 0, 2, 3], [2, 3, 1, 0], [0, 1, 3, 2]
    ];
    // Years ago for v2.events, newest first.
    const YEARS = [57, 200, 570, 2700, 4500, 5200, 11500, 21000, 36000, 73000];
    const sent = new Set();
    let answers = [];
    let current = 0;
    let locked = false;
    let friend = -1;

    const t = key => i18n.t(key);
    const number = value => value.toLocaleString(i18n.currentLang);
    // Russian texts can hold three forms for 21, 22 and 25, split by "|". Other languages have one.
    const plural = (text, value) => {
        const forms = text.split('|');
        return forms[{ one: 0, few: 1 }[new Intl.PluralRules('ru').select(value)] ?? 2] || text;
    };
    const touch = () => matchMedia('(pointer: coarse)').matches;
    // Every event is sent at most once per page load.
    function track(name, extra = {}) {
        if (sent.has(name) || typeof gtag !== 'function') return;
        sent.add(name);
        gtag('event', name, Object.assign({ app_name: 'soul-age' }, extra));
    }
    function show(id) {
        ['startScreen', 'quizScreen', 'resultScreen'].forEach(name => $(name).classList.toggle('active', name === id));
        document.body.classList.toggle('playing', id === 'quizScreen');
        window.scrollTo(0, 0);
    }

    // Quiz
    function start() {
        answers = [];
        friend = -1;
        track('test_start');
        track('quiz_start');
        openQuestion(0, true);
    }
    function openQuestion(index, push) {
        current = index;
        locked = false;
        if (push) history.pushState({ step: index }, '');
        show('quizScreen');
        renderQuestion();
        $('questionText').focus({ preventScroll: true });
    }
    function renderQuestion() {
        const key = `questions.q${current + 1}`;
        $('progressText').textContent = `${current + 1} / ${TOTAL}`;
        $('progressFill').style.width = `${(current + 1) / TOTAL * 100}%`;
        $('questionText').textContent = t(`${key}.text`);
        $('optionsContainer').replaceChildren(...ORDERS[current].map(option => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'option-btn';
            button.textContent = t(`${key}.${LETTERS[option]}`);
            button.classList.toggle('picked', answers[current] === option);
            button.addEventListener('click', () => answer(option, button));
            return button;
        }));
    }
    function answer(option, button) {
        if (locked) return;
        locked = true;
        answers[current] = option;
        document.querySelectorAll('.option-btn').forEach(other => other.classList.toggle('picked', other === button));
        setTimeout(() => {
            if (current + 1 < TOTAL) return openQuestion(current + 1, true);
            history.pushState({ step: 'result' }, '');
            openResult();
            track('test_complete');
            track('quiz_complete');
        }, 180);
    }

    // Result
    const score = () => answers.reduce((sum, option) => sum + option + 1, 0);
    const tierIndex = () => TIERS.findIndex(tier => score() <= tier.to);
    function age() {
        const tier = TIERS[tierIndex()];
        return Math.round(tier.min + (tier.max - tier.min) * (score() - tier.from) / (tier.to - tier.from));
    }
    // What the answers say. The same answers always give the same reading.
    function reading() {
        const total = score();
        const counts = LETTERS.map((_, option) => answers.filter(value => value === option).length);
        // Most chosen first. When two are level, the one picked later in the test goes first.
        const rank = [0, 1, 2, 3].sort((a, b) => counts[b] - counts[a] || answers.lastIndexOf(b) - answers.lastIndexOf(a) || a - b);
        const [first, second] = rank;
        const [top, next, third, least] = rank.map(option => counts[option]);
        const both = [first, second].sort().map(option => LETTERS[option]).join('');
        const core = top === least ? 'even'
            : third >= top - 1 ? `mixed.${LETTERS[rank[3]]}`
            : top === next ? `tie.${both}`
            : top - next >= 4 ? `solo.${LETTERS[first]}`
            : `pair.${LETTERS[first]}${LETTERS[second]}`;
        const lows = [0, 1, 2, 3].filter(option => counts[option] === least);
        const plan = top === least ? 'even' : `${LETTERS[first]}${LETTERS[lows[total % lows.length]]}`;
        // One of the lowest and one of the highest answers.
        const where = option => answers.flatMap((value, i) => value === option ? [i] : []);
        const low = Math.min(...answers);
        const high = Math.max(...answers);
        const old = where(high)[total % counts[high]];
        const young = where(low)[(total + counts[0]) % counts[low]];
        const gap = low === high ? 'same' : LETTERS[low] + LETTERS[high];
        // Two more answers of the leanings the headline is about.
        const why = [];
        (core.startsWith('solo') ? [first, first] : [first, second]).forEach(option => {
            const left = where(option).filter(i => i !== old && i !== young && !why.includes(i));
            if (left.length) why.push(left[total % left.length]);
        });
        return { total, counts, core, plan, old, young, gap, why };
    }
    function line(tag, className, text) {
        const element = document.createElement(tag);
        if (className) element.className = className;
        element.textContent = text;
        return element;
    }
    function answerBlock(i, label = t(`read.lean.${answers[i]}`)) {
        const letter = LETTERS[answers[i]];
        const box = document.createElement('div');
        const points = t(`read.points.${answers[i]}`);
        box.className = 'sa-answer';
        box.append(
            line('small', '', `${label} · ${points}`),
            line('p', 'sa-ask', t(`questions.q${i + 1}.text`)),
            line('p', 'sa-pick-text', t(`questions.q${i + 1}.${letter}`)),
            line('p', '', t(`read.answers.q${i + 1}.${letter}`))
        );
        return box;
    }
    function renderReading(tier) {
        const read = reading();
        $('core').textContent = t(`read.${read.core}`);
        $('counts').replaceChildren(...read.counts.map((count, option) => {
            const row = document.createElement('li');
            const bar = document.createElement('i');
            bar.setAttribute('aria-hidden', 'true');
            bar.style.setProperty('--n', `${count / TOTAL * 100}%`);
            row.append(line('strong', '', t(`read.lean.${option}`)), line('b', '', `${count} / ${TOTAL}`), bar, line('small', '', t(`read.note.${option}`)));
            return row;
        }));
        $('sum').textContent = t('read.sum').replace('{sum}', read.total).replace('{from}', tier.from).replace('{to}', tier.to);
        $('gapAnswers').replaceChildren(...(read.gap === 'same' ? [answerBlock(read.old)] : [answerBlock(read.young, t('read.young')), answerBlock(read.old, t('read.old'))]));
        $('gapText').textContent = t(`read.gap.${read.gap}`);
        $('tryThis').textContent = t(`read.try.${read.plan}`);
        $('why').replaceChildren(...read.why.map(i => answerBlock(i)));
        $('all').replaceChildren(...answers.map((_, i) => answerBlock(i)));
    }
    function openResult() {
        locked = false;
        $('allAnswers').open = false;
        renderResult();
        show('resultScreen');
        $('tierName').focus({ preventScroll: true });
    }
    function item(years, text, own) {
        const row = document.createElement('li');
        const when = document.createElement('small');
        const what = document.createElement('span');
        when.textContent = plural(t('v2.ago'), years).replace('{n}', number(years));
        what.textContent = text;
        if (own) row.className = 'own';
        row.append(when, what);
        return row;
    }
    function renderResult() {
        const tier = TIERS[tierIndex()].key;
        const years = age();
        const events = t('v2.events');
        $('scene').innerHTML = SOUL_CATS.scene(tier);
        $('soulAgeNumber').textContent = number(years);
        $('soulAgeWord').textContent = plural(t('result.years'), years);
        $('tierName').textContent = t(`tiers.${tier}.name`);
        $('tierDesc').textContent = t(`tiers.${tier}.desc`);
        renderReading(TIERS[tierIndex()]);
        $('feedback').textContent = '';
        $('seen').replaceChildren(...YEARS.map((ago, i) => [ago, events[i]]).filter(([ago]) => ago <= years).map(([ago, text]) => item(ago, text)), item(years, t(`tiers.${tier}.name`), true));
        renderPair();
    }
    function renderPair() {
        const mine = tierIndex();
        $('pairPick').replaceChildren(...TIERS.map((tier, i) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.innerHTML = SOUL_CATS.face(tier.key);
            const name = document.createElement('span');
            name.textContent = t(`tiers.${tier.key}.name`);
            button.append(name);
            button.setAttribute('aria-pressed', String(i === friend));
            button.addEventListener('click', () => {
                friend = i;
                track('soul_age_pair');
                renderPair();
                $('pairPick').children[i].focus({ preventScroll: true });
            });
            return button;
        }));
        const box = $('pairResult');
        box.replaceChildren();
        if (friend < 0) return;
        const faces = document.createElement('div');
        faces.setAttribute('aria-hidden', 'true');
        faces.innerHTML = SOUL_CATS.face(TIERS[mine].key) + SOUL_CATS.face(TIERS[friend].key);
        const text = document.createElement('p');
        const gap = Math.abs(mine - friend);
        text.textContent = t(gap === 0 ? 'v2.same' : gap === 1 ? 'v2.near' : 'v2.far');
        box.append(faces, text);
    }

    // Share and picture
    async function share() {
        const data = { title: t('app.title'), text: t('v2.share'), url: URL_NEUTRAL + '?lang=' + document.documentElement.lang };
        const copy = async () => { if (!await SaveShare.copy(`${data.text} ${data.url}`)) throw new DOMException("", "AbortError"); return t('share.copied'); };
        const native = async () => { await navigator.share(data); return ''; };
        for (const way of touch() ? [native, copy] : [copy, native]) {
            try {
                $('feedback').textContent = await way();
                track('share');
                return;
            } catch (error) {
                if (error && error.name === 'AbortError') return;
            }
        }
        $('feedback').textContent = t('v2.noCopy');
    }
    function wrap(x, text, width) {
        const parts = /[\u3040-\u30ff\u4e00-\u9fff]/.test(text) ? [...text] : text.split(/(?<= )/);
        const lines = [''];
        parts.forEach(part => {
            const next = lines[lines.length - 1] + part;
            if (x.measureText(next.trimEnd()).width > width && lines[lines.length - 1] && !/^[、。，！？!?.]$/.test(part)) lines.push(part);
            else lines[lines.length - 1] = next;
        });
        return lines.map(line => line.trim());
    }
    async function savePicture() {
        const tier = TIERS[tierIndex()].key;
        const canvas = document.createElement('canvas');
        canvas.width = 1080;
        canvas.height = 1350;
        const x = canvas.getContext('2d');
        x.fillStyle = '#2B1420';
        x.fillRect(0, 0, 1080, 1350);
        const image = new Image();
        image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(SOUL_CATS.scene(tier).replace('<svg ', '<svg width="960" height="640" '))}`;
        await image.decode();
        x.drawImage(image, 60, 80, 960, 640);
        x.strokeStyle = '#D9A941';
        x.lineWidth = 3;
        x.strokeRect(36, 36, 1008, 1278);
        x.strokeRect(48, 48, 984, 1254);
        x.textAlign = 'center';
        x.fillStyle = '#D9A941';
        x.font = '700 38px Georgia, serif';
        x.fillText(t('result.title'), 540, 800, 880);
        x.fillStyle = '#F7EFDC';
        const line = `${number(age())} ${plural(t('result.years'), age())}`;
        let size = 116;
        do { x.font = `800 ${size}px Georgia, serif`; size -= 6; } while (x.measureText(line).width > 880 && size > 48);
        x.fillText(line, 540, 916, 880);
        x.font = '800 56px Georgia, serif';
        x.fillText(t(`tiers.${tier}.name`), 540, 1000, 880);
        // The headline of the reading, in the largest size that fits above the address.
        x.fillStyle = '#E4DCC4';
        let rows;
        size = 38;
        do {
            x.font = `400 ${size}px system-ui, sans-serif`;
            rows = wrap(x, t(`read.${reading().core}`), 880);
            size -= 2;
        } while (rows.length * size * 1.42 > 170 && size > 22);
        rows.forEach((row, i) => x.fillText(row, 540, 1062 + i * Math.round((size + 2) * 1.42)));
        x.fillStyle = '#D9A941';
        x.font = '700 34px system-ui, sans-serif';
        x.fillText('dopabrain.com/soul-age', 540, 1262);
        const url = canvas.toDataURL('image/png');
        track('save_image');
        if (!touch()) {
            const link = document.createElement('a');
            link.href = url;
            link.download = 'soul-age.png';
            link.click();
            return;
        }
        $('cardImage').src = url;
        $('cardImage').alt = t(`tiers.${tier}.name`);
        $('cardDialog').showModal();
    }

    // Links
    const SHOPS = { de: 'www.amazon.de', fr: 'www.amazon.fr', es: 'www.amazon.es', ja: 'www.amazon.co.jp' };
    const BOOKS = { untetheredSoul: '1572245379', journeyOfSouls: '1567184855' };
    function syncLinks() {
        const lang = i18n.currentLang;
        document.querySelectorAll('a[href^="/"]').forEach(link => {
            const url = new URL(link.getAttribute('href'), location.origin);
            url.searchParams.set('lang', lang);
            link.setAttribute('href', url.pathname + url.search);
        });
        document.querySelectorAll('.curated-item').forEach(link => {
            link.href = `https://${SHOPS[lang] || 'www.amazon.com'}/dp/${BOOKS[link.dataset.curatedKey]}?tag=dopabrain-20`;
        });
    }
    document.querySelectorAll('[data-related]').forEach(link => link.addEventListener('click', () => track('content_cta_click', { cta_surface: 'soul_age_related', destination: link.pathname })));
    document.querySelectorAll('.curated-item').forEach(link => link.addEventListener('click', () => track('curated_resource_click', { resource_key: link.dataset.curatedKey })));

    // Theme and language
    const root = document.documentElement;
    function themeIcon() { $('themeToggle').textContent = root.dataset.theme === 'light' ? '🌙' : '☀️'; }
    try { root.dataset.theme = localStorage.getItem('theme') || root.dataset.theme; } catch (_) {}
    themeIcon();
    $('themeToggle').addEventListener('click', () => {
        root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
        try { localStorage.setItem('theme', root.dataset.theme); } catch (_) {}
        themeIcon();
    });
    const menu = $('langDropdown');
    function openMenu(open) {
        menu.hidden = !open;
        $('langBtn').setAttribute('aria-expanded', String(open));
        if (open) menu.querySelector(`[data-lang="${i18n.currentLang}"]`).focus();
    }
    $('langBtn').addEventListener('click', () => openMenu(menu.hidden));
    document.addEventListener('click', event => { if (!event.target.closest('.sa-lang')) openMenu(false); });
    menu.addEventListener('keydown', event => { if (event.key === 'Escape') { openMenu(false); $('langBtn').focus(); } });
    menu.querySelectorAll('.lang-option').forEach(option => option.addEventListener('click', async () => {
        await i18n.setLanguage(option.dataset.lang);
        openMenu(false);
        $('langBtn').focus();
    }));
    window.addEventListener('soul-age:language', () => {
        syncLinks();
        if ($('quizScreen').classList.contains('active')) renderQuestion();
        if ($('resultScreen').classList.contains('active')) renderResult();
    });

    $('startBtn').addEventListener('click', start);
    $('backBtn').addEventListener('click', () => { if (!locked) history.back(); });
    $('retakeBtn').addEventListener('click', () => { track('test_retry'); start(); });
    $('shareBtn').addEventListener('click', share);
    $('downloadCardBtn').addEventListener('click', () => savePicture().catch(error => console.warn('card', error)));
    $('cardClose').addEventListener('click', () => $('cardDialog').close());
    // Each question is one history entry, so the phone's back button goes to the previous question.
    window.addEventListener('popstate', event => {
        const step = event.state && event.state.step;
        const open = Array.from({ length: TOTAL }, (_, i) => answers[i]).findIndex(value => value === undefined);
        if (step === 'result' && open === -1) return openResult();
        if (typeof step === 'number' && (open === -1 || step <= open)) return openQuestion(step, false);
        show('startScreen');
    });

    $('faces').innerHTML = TIERS.map(tier => SOUL_CATS.face(tier.key)).join('');
    i18n.loadTranslations(i18n.currentLang).then(() => {
        if (!i18n.translations[i18n.currentLang]) i18n.currentLang = 'en';
        i18n.updateUI();
    }).catch(error => console.warn('i18n', error)).finally(() => {
        const loader = $('app-loader');
        if (loader) loader.remove();
    });
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
