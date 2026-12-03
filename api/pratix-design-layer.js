const STYLESHEET_LINK = '<link rel="stylesheet" href="/pratix-standard.css" data-pratix-design-layer="true">';
const THEME_BOOTSTRAP = '<script data-pratix-theme-bootstrap="true">(()=>{try{document.documentElement.dataset.pratixTheme=localStorage.getItem("pratix-theme")==="dark"?"dark":"light"}catch{document.documentElement.dataset.pratixTheme="light"}})();</script>';
const THEME_SCRIPT = '<script defer src="/pratix-theme.js" data-pratix-theme-script="true"></script>';

function applyPratixDesignLayer(html) {
  let output = String(html);
  const hasHead = /<head\b[^>]*>/i.test(output);

  if (!/data-pratix-theme-bootstrap=["']true["']/i.test(output)) {
    if (hasHead) output = output.replace(/<head\b[^>]*>/i, match => `${match}\n${THEME_BOOTSTRAP}`);
    else if (/<body\b/i.test(output)) output = output.replace(/<body\b/i, `${THEME_BOOTSTRAP}\n<body`);
  }
  if (!/data-pratix-theme-script=["']true["']/i.test(output)) {
    if (hasHead) output = output.replace(/<head\b[^>]*>/i, match => `${match}\n${THEME_SCRIPT}`);
    else if (/<body\b/i.test(output)) output = output.replace(/<body\b/i, `${THEME_SCRIPT}\n<body`);
  }

  if (!/<link[^>]+href=["'][^"']*pratix-standard\.css(?:[?#][^"']*)?["']/i.test(output)) {
    if (/<\/head\s*>/i.test(output)) output = output.replace(/<\/head\s*>/i, `  ${STYLESHEET_LINK}\n</head>`);
    else if (/<body\b/i.test(output)) output = output.replace(/<body\b/i, `  ${STYLESHEET_LINK}\n<body`);
  }
  return output;
}

module.exports = { applyPratixDesignLayer };
