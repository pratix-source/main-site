# Monthly marketplace image-source audit

Scanned: 2027-01-01 14:37 UTC

This report flags official-source content changes for review. It does not change marketplace presets automatically. Verify each source statement, update `data/marketplace-image-profiles.json` when warranted, then merge this pull request to publish the reviewed changes.

## Changed or newly observed sources

### `cdiscount-fr`

Source: [https://developer.octopia-io.net/api-reference/product-management/](https://developer.octopia-io.net/api-reference/product-management/)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

```diff
--- previous evidence snippets
+++ current evidence snippets
@@ -1,4 +1,3 @@
-— The incident that started on 30/11/2026 at 22:10 CET has been resolved.
 HTTPS, 500 × 500 https://….jpeg
 "2022-01-14T07:35:19.0000000+00:00" "updatedAt"
 "2021-03-28T08:32:30.0000000+00:00" "integratedProductId"
@@ -10,3 +9,4 @@
 "2022-01-14T07:35:19.045Z" "expireAt"
 "2022-01-14T07:35:19.045Z" "sellers"
 To be able to sell a product, all mandatory data must be filled in correctly (
+: the most common type across categories. It is standalone and displayed individually on the websites, as in the example above. It does not belong to any product group and has no variation dimensions.
```

Page title: Product management – Octopia API documentation
HTTP: 200 · readable text: 87744 characters

Current measurement/rule snippets:
- HTTPS, 500 × 500 https://….jpeg
- "2022-01-14T07:35:19.0000000+00:00" "updatedAt"
- "2021-03-28T08:32:30.0000000+00:00" "integratedProductId"
- "2022-05-24T07:38:39.0000000+00:00" "submissionType"
- "2021-03-28T08:32:30.125Z" "https://static.education.francetv.fr/media/img/hd/img.gif"
- "2021-03-28T08:32:30.125Z" "category"
- "2021-03-28T08:32:30.0000000+00:00" } ] } ],
- "2021-03-28T08:32:30.125Z" "createdAt"
- "2022-01-14T07:35:19.045Z" "expireAt"
- "2022-01-14T07:35:19.045Z" "sellers"
- To be able to sell a product, all mandatory data must be filled in correctly (
- : the most common type across categories. It is standalone and displayed individually on the websites, as in the example above. It does not belong to any product group and has no variation dimensions.

### `ebay-uk`

Source: [https://www.ebay.co.uk/help/selling/listings/adding-pictures-listings?id=4148](https://www.ebay.co.uk/help/selling/listings/adding-pictures-listings?id=4148)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

```diff
--- previous evidence snippets
+++ current evidence snippets
@@ -0,0 +1,12 @@
+Images should have a minimum resolution of 500 x 500 pixels but we recommend images that are about 1600 x 1600. Our photo uploader can take images up to 12MB in size
+Generally, photos in a 1:1 or 16:9 aspect ratio look best in listings, search results and other placements
+A larger picture, up to 400 x 400 pixels, when you hover over the item in search results. Otherwise, your picture is shown at the standard size of 96 pixels
+Using the background enhancement tool eBay photo tips
+When you list an item for sale on eBay, you have to include at least one picture. The first picture you add, called the main photo, appears next to your item’s title in search results. You can add up to 24 pictures.
+Browse to find the photos you want (maximum 12MB each). To select more than one file, hold down the Ctrl key (Windows) or the Command key (Mac). You can rearrange the order once they’re uploaded.
+Crop, rotate, edit the background, and adjust the brightness and contrast of the photo using the icons in the Edit photo screen, then select
+Using the background enhancement tool When creating or editing your listing on the eBay website or the eBay app you can use the background enhancement tool to easily touch up your photos. Here's how:
+When creating or editing your listing on the eBay website or the eBay app you can use the background enhancement tool to easily touch up your photos. Here's how:
+Select the Background icon to automatically replace the background with a solid white colour.
+Tap the Background icon. , to change the background to a solid white colour
+, to change the background to a solid white colour Or, choose from the AI-Generated backgrounds,
```

Page title: Adding pictures to your listings | eBay eBay Home
HTTP: 200 · readable text: 8905 characters

Current measurement/rule snippets:
- Images should have a minimum resolution of 500 x 500 pixels but we recommend images that are about 1600 x 1600. Our photo uploader can take images up to 12MB in size
- Generally, photos in a 1:1 or 16:9 aspect ratio look best in listings, search results and other placements
- A larger picture, up to 400 x 400 pixels, when you hover over the item in search results. Otherwise, your picture is shown at the standard size of 96 pixels
- Using the background enhancement tool eBay photo tips
- When you list an item for sale on eBay, you have to include at least one picture. The first picture you add, called the main photo, appears next to your item’s title in search results. You can add up to 24 pictures.
- Browse to find the photos you want (maximum 12MB each). To select more than one file, hold down the Ctrl key (Windows) or the Command key (Mac). You can rearrange the order once they’re uploaded.
- Crop, rotate, edit the background, and adjust the brightness and contrast of the photo using the icons in the Edit photo screen, then select
- Using the background enhancement tool When creating or editing your listing on the eBay website or the eBay app you can use the background enhancement tool to easily touch up your photos. Here's how:
- When creating or editing your listing on the eBay website or the eBay app you can use the background enhancement tool to easily touch up your photos. Here's how:
- Select the Background icon to automatically replace the background with a solid white colour.
- Tap the Background icon. , to change the background to a solid white colour
- , to change the background to a solid white colour Or, choose from the AI-Generated backgrounds,

## Sources requiring access review

- `hepsiburada-tr` — [https://developers.hepsiburada.com/tr/companies/hepsiburada?product=katalog-urun-entegrasyonu&guide=katalog-onemli-bilgiler&view=guide](https://developers.hepsiburada.com/tr/companies/hepsiburada?product=katalog-urun-entegrasyonu&guide=katalog-onemli-bilgiler&view=guide): HTTPError: HTTP Error 403: Forbidden
- `n11-tr` — [https://magazadestek.n11.com/satis-surecleri/excel-ile-urun-yukleme-864](https://magazadestek.n11.com/satis-surecleri/excel-ile-urun-yukleme-864): HTTPError: HTTP Error 403: Forbidden
- `aliexpress-global` — [https://open.aliexpress.com/doc/api.htm](https://open.aliexpress.com/doc/api.htm): page returned little readable text
- `cdon-nordics` — [https://support.cdon.com/en/support/solutions/articles/206000131834-product-image-guidelines](https://support.cdon.com/en/support/solutions/articles/206000131834-product-image-guidelines): page returned little readable text
- `mercadolivre-br` — [https://www.mercadolivre.com.br/ajuda/Como-tirar-boas-fotos-dos-seus-produtos_805](https://www.mercadolivre.com.br/ajuda/Como-tirar-boas-fotos-dos-seus-produtos_805): HTTPError: HTTP Error 403: Forbidden

## Review checklist

- Open the linked official page and verify whether the change affects a pixel limit, recommendation, zoom threshold, aspect ratio, file format/size, or main-image rule.
- Preserve distinctions between mandatory requirements, recommendations, API field values, legacy guidance, and Pratix working canvases.
- Update only affected profile fields; keep unverified values manual.
- Run `npm test` before merging profile changes.
