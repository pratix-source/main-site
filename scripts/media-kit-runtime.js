function mediaKitRead(){
  return [...document.querySelectorAll('[data-kit-package]')].map((card,index)=>{
    const get=key=>card.querySelector(`[data-kit-field="${key}"]`)?.value?.trim()||'';
    return {name:MEDIA_PACKAGE_NAMES[index],deliverables:get('deliverables'),revisions:get('revisions'),delivery:get('delivery'),rights:get('rights'),paidUsage:get('paidUsage'),price:get('price'),range:get('range')};
  });
}
function mediaKitEscape(value){return String(value||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function mediaKitImage(value){return typeof value==='string'&&/^data:image\/(png|jpeg|webp|gif);base64,/i.test(value)?value:'';}
function mediaKitHtml(data){
  const safe=mediaKitEscape, ui=MEDIA_UI_COPY, color=/^#[0-9a-f]{6}$/i.test(data.accent||'')?data.accent:'#365cf5';
  const font=Math.max(13,Math.min(20,Number(data.fontSize)||16));
  const packages=(data.packages||[]).filter(p=>[p.deliverables,p.price,p.range].some(Boolean));
  const metrics=[['Followers',data.followers],['Average views',data.views],['Average reach',data.reach],['Engagement',data.engagement]].filter(x=>x[1]);
  const photo=mediaKitImage(data.photo);
  const image=photo?`<img class="creator-photo" src="${photo}" alt="${safe(ui.photo)}">`:'';
  const services=packages.length?`<div class="kit-rates">${packages.map(p=>`<article class="kit-rate"><div class="rate-head"><h3>${safe(p.name)}</h3><strong>${safe(p.price||p.range||ui.price)}</strong></div>${p.deliverables?`<p>${safe(p.deliverables)}</p>`:''}<dl>${p.revisions!==''?`<div><dt>${safe(ui.revisions)}</dt><dd>${safe(p.revisions)}</dd></div>`:''}${p.delivery?`<div><dt>${safe(ui.delivery)}</dt><dd>${safe(p.delivery)}</dd></div>`:''}${p.rights?`<div><dt>${safe(ui.rights)}</dt><dd>${safe(p.rights)}</dd></div>`:''}${p.paidUsage?`<div><dt>${safe(ui.paid)}</dt><dd>${safe(p.paidUsage)}</dd></div>`:''}</dl>${p.range&&p.price?`<p class="range">${safe(ui.range)}: ${safe(p.range)}</p>`:''}</article>`).join('')}</div>`:`<p>${safe(ui.deliverables)} · ${safe(ui.price)}</p>`;
  const theme=['clean','editorial','bold','minimal'].includes(data.theme)?data.theme:'clean';
  return `<article class="kit-card theme-${theme}" style="--kit-accent:${color};--kit-font:${font}px" contenteditable="true" aria-label="${safe(ui.services)}"><header class="kit-cover">${image}<div><p class="kit-eyebrow">${safe(ui.services)}</p><h2>${safe(data.creator||'Creator name')}</h2><p>${safe(data.niche||'')}</p></div></header><section class="kit-block"><h3>${safe(ui.about)}</h3><p>${safe(data.bio||'')}</p><p>${safe(data.location)}${data.location&&data.brands?' · ':''}${safe(data.brands)}</p></section><section class="kit-block"><h3>${safe(ui.audience)}</h3><p>${safe(data.audience||'')}</p><div class="kit-metrics">${metrics.map(([label,value])=>`<div><strong>${safe(value)}</strong><span>${label}</span></div>`).join('')}</div><p>${safe(data.platform||'')}</p></section><section class="kit-block"><h3>${safe(ui.services)}</h3>${services}</section><section class="kit-block kit-terms"><h3>${safe(ui.terms)}</h3><p>${safe(ui.rough)} ${safe(ui.factor)}</p></section><footer class="kit-contact"><h3>${safe(ui.contact)}</h3><a href="${/^(https?:\/\/|mailto:)/i.test(data.contact||'')?safe(data.contact):'#'}">${safe(data.contact||'')}</a></footer></article>`;
}
function mediaKitText(data){
  const p=data.packages||[];
  return `# ${data.creator||'Creator Media Kit'}\n\n${data.bio||''}\n\n## ${MEDIA_UI_COPY.about}\n${data.niche||''}\n${data.location||''}\n${data.brands||''}\n\n## ${MEDIA_UI_COPY.audience}\n${data.audience||''}\n${data.platform||''}\nFollowers: ${data.followers||''} · Average views: ${data.views||''} · Average reach: ${data.reach||''} · Engagement: ${data.engagement||''}\n\n## ${MEDIA_UI_COPY.services}\n${p.map(x=>`### ${x.name}\n${MEDIA_UI_COPY.price}: ${x.price||'Not provided'}${x.range?` (${MEDIA_UI_COPY.range}: ${x.range})`:''}\n${MEDIA_UI_COPY.deliverables}: ${x.deliverables||'Not provided'}\n${MEDIA_UI_COPY.revisions}: ${x.revisions||'Not provided'}\n${MEDIA_UI_COPY.delivery}: ${x.delivery||'Not provided'}\n${MEDIA_UI_COPY.rights}: ${x.rights||'To be agreed'}\n${MEDIA_UI_COPY.paid}: ${x.paidUsage||'To be agreed'}`).join('\n\n')}\n\n## ${MEDIA_UI_COPY.terms}\n${MEDIA_UI_COPY.rough} ${MEDIA_UI_COPY.factor}\n\n${MEDIA_UI_COPY.contact}: ${data.contact||''}`;
}
