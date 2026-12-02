let ugcScripts = '';
let ugcBrief = '';
let ugcTab = 'scripts';

function ugcCopy(code) { return UGC_DICT[code] || UGC_DICT.en; }
function ugcLines(value) { return String(value || '').split(/[\n;]+/).map(x => x.trim()).filter(Boolean); }
function ugcSub(template, vars) {
  return String(template || '').replace(/\{(\w+)\}/g, (_, key) => String(vars[key] || ''));
}
function ugcEscapeCsv(value) { return '"' + String(value || '').replaceAll('"', '""') + '"'; }
function ugcRender(v) {
  const language = UGC_DICT[v.language] ? v.language : LANG;
  const c = ugcCopy(language);
  const o = c.out;
  const product = String(v.product || 'Product').trim();
  const audience = String(v.audience || 'the intended audience').trim();
  const problem = String(v.problem || 'this everyday challenge').trim();
  const benefits = ugcLines(v.benefits);
  const proofs = ugcLines(v.proof);
  const objections = ugcLines(v.objections);
  const benefit = benefits[0] || product;
  const proof = proofs[0] || '';
  const objection = objections[0] || '';
  const duration = [15, 30, 45].includes(+v.duration) ? +v.duration : 30;
  const selected = v.format && v.format !== 'all' ? [v.format] : ['problem','before','testimonial','unboxing','tutorial','founder'];
  const formats = {
    problem: ['hook','demo',proof ? 'proof':'proof',objection ? 'objection':'objection','cta'],
    before: ['before','demo','after',proof ? 'proof':'proof','cta'],
    testimonial: ['hook','testimonial','demo','proof','cta'],
    unboxing: ['hook','unboxing','demo','proof','cta'],
    tutorial: ['hook','tutorial','demo','objection','cta'],
    founder: ['founder','founder','demo','proof','cta']
  };
  const claimRegex = /\b(?:guarantee(?:d)?|number one|#1|best|cure(?:s|d)?|treat(?:s|ed)?|heal(?:s|ed)?|risk[- ]free|clinically proven|doctor[- ]approved|FDA[- ]approved|100%|double\s+(?:your|the|sales|revenue|income|results?|profits?|conversions?)|increase[sd]?|boost[sd]?|improve[sd]?|save[sd]?|earn(?:ing|s)?|income|profit|ROI|results? in|removes?|eliminates?|permanent|zero risk|miracle|cure|garanti(?:li|s)?|iyileştir(?:ir|di)?|tedavi(?: eder|si)?|hastalık|klinik olarak|doktor onaylı|risksiz|en iyi|1 numara|kesin(?:likle)?|%100|gelir|kazanç|kâr|artır(?:ır|ır)?|yükselt(?:ir)?|tasarruf|sonuç garantisi|mucize|ortadan kaldırır|kalıcı|salud|cura(?:r|ción)?|garantiza|ingresos|ganancias|beneficio|renda|lucro|garanzia|reddito|guarigione|garantie|Einkommen|Gewinn|heilt|behandelt|inkomst|förbättrar|tulo|parantaa|保证|治愈|治疗|保证收益|收入|利润|永久|零风险)\b/ig;
  const detectClaims = value => {
    const text = String(value || '');
    const matched = text.match(new RegExp(claimRegex.source, claimRegex.flags)) || [];
    const zh = text.match(/保证收益|保证|治愈|治疗|收入|利润|永久|零风险/g) || [];
    return [...new Set([...matched, ...zh].map(x => x.trim()))];
  };
  const claimFieldValues = {product:v.product,category:v.category,benefits:v.benefits,audience:v.audience,offer:v.offer,problem:v.problem,objections:v.objections,proof:v.proof,tone:v.tone};
  const claimHitsByField = Object.fromEntries(Object.entries(claimFieldValues).map(([key,value]) => [key,detectClaims(value)]));
  const claimHits = [...new Set(Object.values(claimHitsByField).flat())].slice(0, 12);
  const safeField = (key, value) => {
    const raw = String(value || '').trim();
    if (!raw) return '';
    const pieces = ugcLines(raw);
    return (pieces.length ? pieces : [raw]).map(piece => detectClaims(piece).length ? c.out.claimPlaceholder : piece).join('; ');
  };
  const safeProduct = safeField('product',product) || product;
  const safeCategory = safeField('category',v.category);
  const safeAudience = safeField('audience',audience) || audience;
  const safeProblem = safeField('problem',problem) || problem;
  const safeTone = safeField('tone',v.tone) || v.tone || '—';
  const safeOffer = safeField('offer',v.offer);
  const safeBenefits = benefits.map(item => safeField('benefits',item));
  const safeBenefit = safeBenefits[0] || safeProduct;
  const safeObjections = objections.map(item => safeField('objections',item));
  const safeObjection = safeObjections.find(Boolean) || '';
  const safeProofs = proofs.map(item => safeField('proof',item));
  const safeProof = safeProofs.find(item => item && item !== c.out.claimPlaceholder) || (proofs.length ? c.out.claimPlaceholder : '');
  const lines = [];
  lines.push('# ' + o.title, '', c.fields[0] + ': ' + safeProduct + ' · ' + c.fields[9] + ': ' + (v.platform || 'TikTok') + ' · ' + c.fields[3] + ': ' + safeAudience + ' · ' + o.target + ': ' + duration + 's', '', o.review);
  if (claimHits.length) {
    lines.push('', o.flagged + ':');
    claimHits.forEach(hit => lines.push('- “' + hit + '” — ' + o.proof));
  } else lines.push('', o.noClaims);
  lines.push('', '## ' + c.sectionTitles.platform, c.platformNotes[v.platform] || c.platformNotes['TikTok'], '', o.draft, '');
  for (const format of selected) {
    const flow = formats[format];
    if (!flow) continue;
    lines.push('## ' + (c.format[format] || format), '');
    for (let i = 0; i < 3; i++) {
      const variation = i + 1;
      const promptSet = c.prompts;
      const section = [];
      const speechLines = [];
      for (let sceneIndex = 0; sceneIndex < flow.length; sceneIndex++) {
        const kind = flow[sceneIndex];
        const interpolated = ugcDirection(c, kind, i, {product:safeProduct,problem:safeProblem,benefit:safeBenefit,proof:safeProof,objection:safeObjection || o.noAnswer});
        const spoken = ugcDialogue(c, kind, i, {product:safeProduct,problem:safeProblem,benefit:safeBenefit,proof:safeProof,objection:safeObjection});
        speechLines.push(spoken);
        const boundaries = Array.from({length:6}, (_, n) => Math.round(n * duration / 5));
        const sceneName = c.scenes[format][sceneIndex] || o.scene + ' ' + (sceneIndex + 1);
        const safeDetail = kind === 'demo' && safeBenefits.length ? safeBenefit : safeProduct;
        const imageName = document.querySelector('#productPhoto')?.files?.[0]?.name;
        section.push('### ' + o.scene + ' ' + (sceneIndex + 1) + ' · ' + sceneName + ' · ' + boundaries[sceneIndex] + '–' + boundaries[sceneIndex + 1] + 's');
        section.push(o.spoken + ': “' + spoken + '”');
        section.push(o.direction + ': ' + interpolated);
        section.push(o.camera + ': ' + c.shots.camera[(i + sceneIndex) % c.shots.camera.length]);
        section.push(o.broll + ': ' + c.shots.broll[(i + sceneIndex) % c.shots.broll.length]);
        section.push(o.onscreen + ': ' + c.shots.overlay + safeDetail);
        section.push(o.visual + ': ' + (imageName || c.briefCopy.photo) + ' — ' + c.briefCopy.visual);
        if (kind === 'cta') section.push(o.cta + ': ' + spoken);
        if (kind === 'cta' && safeOffer) section.push(o.offer + ': ' + safeOffer);
      }
      const countedSpeech = speechLines.join(' ').replace(/\[[^\]]*\]/g, '').trim();
      const words = countedSpeech.split(/\s+/).filter(Boolean).length;
      const estimated = Math.max(1, Math.ceil(words / 2.4));
      lines.push('### ' + o.variation + ' ' + variation, '', ...section, '', o.words + ': ' + words + ' · ' + o.durationEstimate + ': about ' + estimated + 's · ' + o.target + ': ' + duration + 's', ...(estimated > duration ? ['', o.trimToFit] : []), '', o.draft, '');
    }
  }
  if (claimHits.length) lines.push('## ' + o.proof, claimHits.map(x => '- ' + x).join('\n'));
  if (proofs.length) lines.push('', '## ' + (claimHitsByField.proof.length ? o.proof : o.provided), ...safeProofs.map(x => '- ' + x));
  else lines.push('', '## ' + o.noProof);
  const scripts = lines.join('\n');
  const brief = [
    '# ' + c.ui.brief, '',
    c.fields[0] + ': ' + safeProduct,
    c.fields[1] + ': ' + (safeCategory || '—'),
    c.fields[9] + ': ' + (v.platform || 'TikTok'),
    c.fields[3] + ': ' + safeAudience,
    o.target + ': ' + duration + 's',
    c.fields[11] + ': ' + (v.format && v.format !== 'all' ? c.format[v.format] : selected.map(format=>c.format[format]).join(', ')),
    c.fields[8] + ': ' + safeTone, '',
    '## ' + o.objective, promptSetObjective(c, safeProduct, safeAudience), '',
    '## ' + c.sectionTitles.performance, safeTone + ' — ' + c.performanceNotes, '',
    '## ' + c.sectionTitles.platform, c.platformNotes[v.platform] || c.platformNotes['TikTok'], '',
    ...(safeOffer ? ['## ' + o.offer, safeOffer, ''] : []),
    ...(proofs.length ? ['## ' + (claimHitsByField.proof.length ? o.proof : o.provided), ...safeProofs.map(point=>'- ' + point), ''] : ['## ' + o.noProof, '']),
    '## ' + o.instructions,
    ...selected.flatMap(format=>{const flow=formats[format];const times=Array.from({length:6},(_,n)=>Math.round(n*duration/5));return ['### ' + c.format[format], ...c.scenes[format].map((scene,i)=>(i+1)+'. '+times[i]+'–'+times[i+1]+'s · '+scene+' — “'+ugcDialogue(c,flow[i],i%3,{product:safeProduct,problem:safeProblem,benefit:safeBenefit,proof:safeProof,objection:safeObjection})+'” · '+c.shots.camera[i%3])]}), '',
    '## ' + o.assets,
    '- ' + (document.querySelector('#productPhoto')?.files?.[0]?.name || c.briefCopy.photo),
    ...c.briefCopy.assets.map(item=>'- '+item), '',
    '## ' + o.checklist,
    '- ' + o.review,
    ...c.briefCopy.checklist.map(item=>'- '+item), '',
    '## ' + o.avoid,
    '- ' + o.proofRule,
    '- ' + o.testimonialRule,
    '- ' + o.beforeRule,
    '- ' + o.founderRule,
    '- ' + o.permission,
    ...(claimHits.length ? ['', o.proof, ...claimHits.map(x => '- ' + x)] : []), '', o.draft
  ].join('\n');
  return {scripts,brief};
}
function ugcDirection(c, kind, index, vars) {
  const template = c.prompts[kind] && c.prompts[kind][index];
  if (kind === 'proof' && !vars.proof) return c.out.proofRule;
  if (kind === 'objection' && !vars.objection) return c.out.noAnswer;
  return ugcSub(template || '', vars);
}
function ugcDialogue(c, kind, index, vars) {
  let template;
  if (kind === 'hook' || kind === 'cta') template = c.prompts[kind][index];
  else if (kind === 'proof' && !vars.proof) return c.out.noProof;
  else if (kind === 'objection' && !vars.objection) return c.out.noAnswer;
  else template = c.dialogue[kind] && c.dialogue[kind][index];
  return ugcSub(template || c.out.review, {...vars, proof:vars.proof || c.out.noProof, objection:vars.objection || c.out.noAnswer});
}
function promptSetObjective(c, safeProduct, safeAudience) {
  return c.briefCopy.objective + ' ' + c.fields[0] + ': ' + safeProduct + ' · ' + c.fields[3] + ': ' + safeAudience + '.';
}
function ugcShowTab(tab) {
  if (ugcTab === 'scripts') ugcScripts = out.innerText;
  else if (ugcTab === 'brief') ugcBrief = out.innerText;
  ugcTab = tab;
  const text = tab === 'brief' ? ugcBrief : ugcScripts;
  out.innerText = text || ugcCopy(UGC_DICT[LANG] ? LANG : 'en').ui.empty;
  set(out.innerText);
  ugcStore();
  document.querySelectorAll('[data-ugc-tab]').forEach(button => button.setAttribute('aria-selected', String(button.dataset.ugcTab === tab)));
}
function ugcStore() { try { if(ugcTab==='scripts')ugcScripts=out.innerText;else if(ugcTab==='brief')ugcBrief=out.innerText;localStorage.setItem(store, JSON.stringify({values:values(),output:out.innerText,tab:ugcTab,scriptOutput:ugcScripts,briefOutput:ugcBrief})); } catch(e) {} }
function ugcSelectedVariation() {
  const selector = document.querySelector('#ugcVariationSelect');
  if (!selector) return out.innerText;
  const [format,number] = selector.value.split('|');
  const c = ugcCopy(values().language || LANG);
  const current = ugcTab === 'scripts' ? out.innerText : ugcScripts;
  const heading = '## ' + c.format[format];
  const variationHeading = '### ' + c.out.variation + ' ' + number;
  const formatStart = current.indexOf(heading);
  const start = formatStart >= 0 ? current.indexOf(variationHeading,formatStart) : -1;
  if(start < 0) return current;
  const nextVariation = current.indexOf('### '+c.out.variation+' ',start+variationHeading.length);
  const nextFormat = current.indexOf('\n## ',start+variationHeading.length);
  const ends=[nextVariation,nextFormat].filter(x=>x>=0);
  return current.slice(start,ends.length?Math.min(...ends):current.length).trim();
}
function ugcRenderControls() {
  const c = ugcCopy(LANG);
  const v = values();
  const formats = v.format && v.format !== 'all' ? [v.format] : ['problem','before','testimonial','unboxing','tutorial','founder'];
  const choices = formats.flatMap(format=>[1,2,3].map(number=>'<option value="'+format+'|'+number+'">'+c.format[format]+' · '+c.ui.variationLabel+' '+number+'</option>')).join('');
  preview.innerHTML = '<div class="actions ugc-tabs" role="tablist" aria-label="' + c.ui.scripts + '">' +
    '<button class="btn ghost" type="button" role="tab" data-ugc-tab="scripts" aria-selected="true">' + c.ui.scripts + '</button>' +
    '<button class="btn ghost" type="button" role="tab" data-ugc-tab="brief" aria-selected="false">' + c.ui.brief + '</button>' +
    '<button class="btn ghost" type="button" id="ugcTeleprompter">' + c.ui.teleprompter + '</button></div>' +
    '<p class="small">' + c.ui.review + '</p><div class="actions"><label class="small" for="ugcVariationSelect">' + c.ui.variationLabel + '</label><select id="ugcVariationSelect">' + choices + '</select><button type="button" class="btn ghost" id="ugcCopyVariation">' + c.ui.copyVariation + '</button></div>';
  preview.querySelectorAll('[data-ugc-tab]').forEach(button => button.addEventListener('click', () => ugcShowTab(button.dataset.ugcTab)));
  preview.querySelector('#ugcCopyVariation').addEventListener('click', () => {
    const [format,number] = preview.querySelector('#ugcVariationSelect').value.split('|');
    const outputCopy = ugcCopy(values().language || LANG);
    const selectedText = ugcSelectedVariation();
    if(!selectedText){toast.textContent=c.ui.invalid;return;}
    copy(selectedText);
  });
  preview.querySelector('#ugcTeleprompter').addEventListener('click', () => {
    const dialog = document.querySelector('#teleprompterDialog');
    const text = document.querySelector('#teleprompterText');
    text.textContent = ugcTab === 'brief' ? ugcBrief : ugcSelectedVariation();
    if (dialog && typeof dialog.showModal === 'function') dialog.showModal(); else window.alert(text.textContent);
  });
}

function ugcImportJSON(raw) {
  const c = ugcCopy(LANG);
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('object required');
    const flat = {};
    const walk = (obj, depth) => {
      if (!obj || typeof obj !== 'object' || depth > 5) return;
      for (const [key, value] of Object.entries(obj)) {
        const normalized = key.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (value && typeof value === 'object' && !Array.isArray(value)) walk(value, depth + 1);
        else flat[normalized] = Array.isArray(value) ? value.join('\n') : String(value ?? '');
      }
    };
    walk(parsed,0);
    const aliases = {
      product:['product','productname','name','title','itemname'],
      category:['category','productcategory','type'],
      benefits:['benefits','mainbenefits','keybenefits','features','sellingpoints','productfeatures'],
      audience:['audience','targetaudience','customer','customers'],
      offer:['offer','price','priceoroffer','promotion','deal'],
      problem:['problem','customerproblem','painpoint','challenge'],
      objections:['objections','commonobjections','concerns','faq'],
      proof:['proof','proofpoints','evidence','proofpointssuppliedbyyou'],
      tone:['tone','brandtone','voice'],
      platform:['platform','channel'],
      duration:['duration','durationseconds','videoduration'],
      format:['format','scriptformat','creativeformat'],
      language:['language','contentlanguage','outputlanguage']
    };
    for (const [field, keys] of Object.entries(aliases)) {
      const found = keys.map(k => flat[k]).find(value => value !== undefined && value !== '');
      if (found === undefined || !form.elements[field]) continue;
      const element = form.elements[field];
      if (element.tagName === 'SELECT') {
        if (field === 'language') {
          const lower = found.toLowerCase();
          const code = UGC_LANGS.find(x => x === lower) || UGC_LANGS.find(x => ugcCopy(LANG).contentLanguages[x].toLowerCase() === lower);
          if (code) element.value = code;
        } else {
          const option = [...element.options].find(x => x.value.toLowerCase() === found.toLowerCase() || x.text.toLowerCase() === found.toLowerCase());
          if (option) element.value = option.value;
        }
      } else element.value = found;
    }
    toast.textContent = c.ui.imported;
    return true;
  } catch (error) {
    toast.textContent = c.ui.invalid;
    return false;
  }
}
function ugcSetPhoto(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const holder = document.querySelector('#photoPreview');
  if (!holder) return;
  const old = holder.querySelector('img');
  if (old && old.dataset.objectUrl) URL.revokeObjectURL(old.dataset.objectUrl);
  const image = document.createElement('img');
  image.alt = ugcCopy(LANG).ui.photoAlt;
  image.style.cssText = 'max-width:100%;max-height:220px;border-radius:12px;margin-top:8px';
  image.src = URL.createObjectURL(file);
  image.dataset.objectUrl = image.src;
  holder.replaceChildren(image);
}
function ugcAttach() {
  document.querySelector('#importCommerce').addEventListener('click', () => ugcImportJSON(document.querySelector('#commerceJson').value));
  document.querySelector('#productPhoto').addEventListener('change', event => ugcSetPhoto(event.target.files[0]));
  document.querySelector('#closeTeleprompter').addEventListener('click', () => document.querySelector('#teleprompterDialog').close());
  document.querySelector('#teleprompterSize').addEventListener('input', event => { document.querySelector('#teleprompterText').style.fontSize = event.target.value + 'px'; });
  const imageInput = document.querySelector('#fileImport');
  imageInput.addEventListener('change', event => { const file = event.target.files[0]; if (file && file.type.startsWith('image/')) ugcSetPhoto(file); });
}
function ugcInit() {
  ugcAttach();
  const draft = JSON.parse(localStorage.getItem(store) || 'null');
  if (draft && draft.values) {
    for (const [key,value] of Object.entries(draft.values)) {
      const el = form.elements[key];
      if (el && !(el instanceof RadioNodeList)) el.value = value;
    }
    const generated = ugcRender(values());
    ugcScripts = draft.scriptOutput || (draft.tab === 'brief' ? generated.scripts : (draft.output || generated.scripts));
    ugcBrief = draft.briefOutput || (draft.tab === 'brief' ? (draft.output || generated.brief) : generated.brief);
    ugcTab = draft.tab === 'brief' ? 'brief' : 'scripts';
    ugcRenderControls();
    set(ugcTab === 'brief' ? ugcBrief : ugcScripts);
    ugcStore();
  } else {
    form.elements.product.value = 'Foldable desk organizer';
    form.elements.category.value = 'Home office accessories';
    form.elements.benefits.value = 'Foldable design\nThree separate compartments';
    form.elements.audience.value = 'People with compact home-office desks';
    form.elements.problem.value = 'Desk items are hard to organize in a small workspace';
    form.elements.objections.value = 'How much space does it take when folded?\nWhat items fit in each compartment?';
    form.elements.tone.value = 'Clear, natural and honest';
    form.elements.platform.value = 'TikTok';
    form.elements.duration.value = '30';
    form.elements.format.value = 'all';
    form.elements.language.value = LANG;
    make();
  }
}
