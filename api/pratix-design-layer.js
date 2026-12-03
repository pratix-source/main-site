const STYLESHEET_LINK = '<link rel="stylesheet" href="/pratix-standard.css" data-pratix-design-layer="true">';

function applyPratixDesignLayer(html) {
  const source = String(html);
  if (/<link[^>]+href=["'][^"']*pratix-standard\.css(?:[?#][^"']*)?["']/i.test(source)) return source;
  if (/<\/head\s*>/i.test(source)) return source.replace(/<\/head\s*>/i, `  ${STYLESHEET_LINK}\n</head>`);
  if (/<body\b/i.test(source)) return source.replace(/<body\b/i, `  ${STYLESHEET_LINK}\n<body`);
  return source;
}

module.exports = { applyPratixDesignLayer };
