# Monthly marketplace image-source audit

Scanned: 2026-12-15 22:13 UTC

This report flags official-source content changes for review. It does not change marketplace presets automatically. Verify each source statement, update `data/marketplace-image-profiles.json` when warranted, then merge this pull request to publish the reviewed changes.

## Changed or newly observed sources

### `taobao-cn`

Source: [https://developer.alibaba.com/support/announcementDetail.htm?source=search&id=25721](https://developer.alibaba.com/support/announcementDetail.htm?source=search&id=25721)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

Page title: 淘宝开放平台 - 支持中心
HTTP: 200 · readable text: 1030 characters

Current measurement/rule snippets:
- 发布于: 2024-01-26 16:38:01 为降低卖家作图成本，帮助卖家提升详情主图展示效率，同时为了防止卖家因图片尺寸误上传而影响商品转化，商品发布端将在主图区域为卖家提供尺寸校验能力。

### `cdiscount-fr`

Source: [https://developer.octopia-io.net/api-reference/product-management/](https://developer.octopia-io.net/api-reference/product-management/)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

```diff
--- previous evidence snippets
+++ current evidence snippets
@@ -9,4 +9,4 @@
 "2021-03-28T08:32:30.125Z" "createdAt"
 "2022-01-14T07:35:19.045Z" "expireAt"
 "2022-01-14T07:35:19.045Z" "sellers"
-{ "items": [ { "propertyReference": "24077", "label": "Power supply", "necessity": "Mandatory", "isRanged": true, "isMultiple": true, "choices": ["Electrique", "Batterie"] }, { "propertyReference": "1250", "label": "Weight", "necessity": "Recommended", "unit": "kg", "isNumeric": true, "isRanged": false } ] }
+To be able to sell a product, all mandatory data must be filled in correctly (
```

Page title: Product management – Octopia API documentation
HTTP: 200 · readable text: 87011 characters

Current measurement/rule snippets:
- — The incident that started on 30/11/2026 at 22:10 CET has been resolved.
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

### `trendyol-tr`

Source: [https://developers.trendyol.com/v2.0/docs/product-create-v2](https://developers.trendyol.com/v2.0/docs/product-create-v2)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

```diff
--- previous evidence snippets
+++ current evidence snippets
@@ -1,3 +1,11 @@
 This is a list of URL addresses for product images. Image URLs must be SSL-certified "https" formatted addresses. A maximum of 8 images can be added to one barcode. The image dimensions must be 1200x1800 pixels and 96dpi.
--The maximum number of items that can be sent in a single request is 1,000.
+-Before transferring products using this method, relevant details must be retrieved via the Trendyol Brand List, Category List, Category Attribute Information, and Category Attribute Values services.
+-To define a value in the "fastDeliveryType" field, the "deliveryDuration" field must be set to 1.
+-Following a successful product create request, product approval process starts. Products that are under approval or rejected will not go live. In this case you need to check product status through the productFilter service.
+dimensionalWeight Decimal quantity
+Passing a value in the "fastDeliveryType" field will no longer be required, and even if sent, it will not be processed. You can only enter one of the values specified above under "deliveryDuration".
+In accordance with the relevant legislation, you are required to enter the relevant information about your product into the system using the "Batch/Lot/Expiration Date Information" field. For example: Batch No: 011220, Serial No: M00A59153, Expiration Date: 12/12/2012, Lot No: 0301A79
 { "items": [ { "barcode": "TestBarcode", "title": "string", "description": "string", "productMainId": "string", "brandId": 1, "categoryId": 1, "quantity": 0, "stockCode": "string", "origin": "AD", "dimensionalWeight": 0, "listPrice": 0, "salePrice": 0, "vatRate": 0, "lotNumber": "string", "cargoProviders": ["cargo company code"], "shipmentAddressId": 0, "ret
+NOT : If a product has more than one variant (such as XL and L size of the product), the request is expected to be sent in multiple instances. Only the attributes section of the product must be differentiated.
+The product opens in separate contents. The most commonly used slicer value on the system is color, but in electronics categories, it can be used as a slicer value (like for internal memory) to allow the product to open in separate contents. (The category feature service must return slicer=true.)
+These are different sizes of the same product within the same content. The product will not open in different content sections. Only one variant can be selected per category. Multiple selections are not allowed.
```

Page title: Product Create v2
HTTP: 200 · readable text: 7410 characters

Current measurement/rule snippets:
- This is a list of URL addresses for product images. Image URLs must be SSL-certified "https" formatted addresses. A maximum of 8 images can be added to one barcode. The image dimensions must be 1200x1800 pixels and 96dpi.
- -Before transferring products using this method, relevant details must be retrieved via the Trendyol Brand List, Category List, Category Attribute Information, and Category Attribute Values services.
- -To define a value in the "fastDeliveryType" field, the "deliveryDuration" field must be set to 1.
- -Following a successful product create request, product approval process starts. Products that are under approval or rejected will not go live. In this case you need to check product status through the productFilter service.
- dimensionalWeight Decimal quantity
- Passing a value in the "fastDeliveryType" field will no longer be required, and even if sent, it will not be processed. You can only enter one of the values specified above under "deliveryDuration".
- In accordance with the relevant legislation, you are required to enter the relevant information about your product into the system using the "Batch/Lot/Expiration Date Information" field. For example: Batch No: 011220, Serial No: M00A59153, Expiration Date: 12/12/2012, Lot No: 0301A79
- { "items": [ { "barcode": "TestBarcode", "title": "string", "description": "string", "productMainId": "string", "brandId": 1, "categoryId": 1, "quantity": 0, "stockCode": "string", "origin": "AD", "dimensionalWeight": 0, "listPrice": 0, "salePrice": 0, "vatRate": 0, "lotNumber": "string", "cargoProviders": ["cargo company code"], "shipmentAddressId": 0, "ret
- NOT : If a product has more than one variant (such as XL and L size of the product), the request is expected to be sent in multiple instances. Only the attributes section of the product must be differentiated.
- The product opens in separate contents. The most commonly used slicer value on the system is color, but in electronics categories, it can be used as a slicer value (like for internal memory) to allow the product to open in separate contents. (The category feature service must return slicer=true.)
- These are different sizes of the same product within the same content. The product will not open in different content sections. Only one variant can be selected per category. Multiple selections are not allowed.

### `etsy-global`

Source: [https://help.etsy.com/hc/en-us/articles/115015663347-Requirements-and-Best-Practices-for-Images-in-Your-Etsy-Shop](https://help.etsy.com/hc/en-us/articles/115015663347-Requirements-and-Best-Practices-for-Images-in-Your-Etsy-Shop)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

Page title: Requirements and Best Practices for Images in Your Etsy Shop – Etsy Help
HTTP: 200 · readable text: 9059 characters

Current measurement/rule snippets:
- We recommend your listing photos have a width and height of at least 2000 pixels or more. Your first listing photo should have a width and height of at least 635 pixels to avoid showing up lower in searches.
- 500 x 500px Learn more about uploading a logo.
- 00 x 400px Learn more about uploading a profile photo.
- 170 x 100px Learn more about Etsy Teams
- 760 x 100px Learn more about uploading an order receipt banner here.
- The minimum required size for mini shop banners is 1200 x 160px. The recommended size is 1600 x 213px.
- 1200 x 300px. The recommended size is
- 600 x 400px Learn more about uploading a big shop banner here.
- 1200 x 300px. Learn more about uploading a carousel banner here.
- For 2 images, the minimum required size is 600 x 300px.
- For 3 images, the minimum required size is 400 x 300px.
- For 4 images, the minimum required size is 300 x 300px.

### `walmart-us`

Source: [https://marketplacelearn.walmart.com/guides/Item%20setup/Item%20content,%20imagery,%20and%20media/Product-detail-page:-Image-guidelines-&-requirements](https://marketplacelearn.walmart.com/guides/Item%20setup/Item%20content,%20imagery,%20and%20media/Product-detail-page:-Image-guidelines-&-requirements)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

```diff
--- previous evidence snippets
+++ current evidence snippets
@@ -2,5 +2,11 @@
 1500px x 1500px Swatch Pixel Dimensions:
 100px x 100px Aspect Ratio:
 1:1 (Square) Background:
-We recommend that you use the 14-digit GTIN in the file name
-8 bits per pixel Pixel Dimensions:
+As a Marketplace seller, you must comply with Walmart Marketplace’s image guidelines and requirements. High quality images help provide accurate content for customers so they can enjoy a positive shopping experience on Walmart.com.
+Images must not violate the Prohibited Products Policy
+Prohibited Products Policy or any other Walmart policies. This includes but is not limited to:
+Images must be truthful, rights-compliant and accurately represent the product customers will receive, including its size, color, quantity, materials or ingredients, features, benefits and limitations.
+AI-generated images must depict an actual product without materially altering or misrepresenting it. Images of fictional products are prohibited.
+All imagery must comply with Marketplace policies, including our
+Images must not misrepresent a product, make unsubstantiated or unsafe claims, or fabricate reviews or endorsements.
+File Format: JPEG, JPG, PNG, BMP (GIF images aren't permitted)
```

Page title: Marketplace Learn Walmart Marketplace Learn
HTTP: 200 · readable text: 7898 characters

Current measurement/rule snippets:
- 2200px x 2200px Minimum Pixel Dimensions for Zoom:
- 1500px x 1500px Swatch Pixel Dimensions:
- 100px x 100px Aspect Ratio:
- 1:1 (Square) Background:
- As a Marketplace seller, you must comply with Walmart Marketplace’s image guidelines and requirements. High quality images help provide accurate content for customers so they can enjoy a positive shopping experience on Walmart.com.
- Images must not violate the Prohibited Products Policy
- Prohibited Products Policy or any other Walmart policies. This includes but is not limited to:
- Images must be truthful, rights-compliant and accurately represent the product customers will receive, including its size, color, quantity, materials or ingredients, features, benefits and limitations.
- AI-generated images must depict an actual product without materially altering or misrepresenting it. Images of fictional products are prohibited.
- All imagery must comply with Marketplace policies, including our
- Images must not misrepresent a product, make unsubstantiated or unsafe claims, or fabricate reviews or endorsements.
- File Format: JPEG, JPG, PNG, BMP (GIF images aren't permitted)

### `bol-nl-be`

Source: [https://partnerplatform.bol.com/en/idp/rules-for-images](https://partnerplatform.bol.com/en/idp/rules-for-images)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

```diff
--- previous evidence snippets
+++ current evidence snippets
@@ -1,4 +1,12 @@
 at least 500×500 pixels and a maximum of 6000×6000 pixels
 minimum size of 1200×1200 pixels Ensure that the main image has a
 minimum size of 1200×1200 pixels. Ensure that the
-at least 30 KB and a maximum of 10 MB The image must be
+The main image must meet the following requirements: The file size must be
+The file size must be at least 30 KB and a maximum of 10 MB
+The image must be at least 500×500 pixels and a maximum of 6000×6000 pixels
+towards the stated minimum and maximum pixels. zoom function
+zoom function , which makes details of an item visible, works with images with a
+white, neutral background with no visible shadows.
+The main image must not contain models, texts, or other statements
+The main image must not be a lifestyle image
+white, neutral background with no visible shadows. For the
```

Page title: These rules apply to your images | Partnerplatform
HTTP: 200 · readable text: 6406 characters

Current measurement/rule snippets:
- at least 500×500 pixels and a maximum of 6000×6000 pixels
- minimum size of 1200×1200 pixels Ensure that the main image has a
- minimum size of 1200×1200 pixels. Ensure that the
- The main image must meet the following requirements: The file size must be
- The file size must be at least 30 KB and a maximum of 10 MB
- The image must be at least 500×500 pixels and a maximum of 6000×6000 pixels
- towards the stated minimum and maximum pixels. zoom function
- zoom function , which makes details of an item visible, works with images with a
- white, neutral background with no visible shadows.
- The main image must not contain models, texts, or other statements
- The main image must not be a lifestyle image
- white, neutral background with no visible shadows. For the

### `amazon-pt`

Source: [https://sellercentral-europe.amazon.com/](https://sellercentral-europe.amazon.com/)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

Page title: Expand Your Business Across Europe — Amazon Seller Central
HTTP: 200 · readable text: 7215 characters

No measurement/rule snippets were extracted. The page may require JavaScript or seller login.

### `amazon-uk`

Source: [https://sellercentral.amazon.co.uk/help/hub/reference/external/G200216080](https://sellercentral.amazon.co.uk/help/hub/reference/external/G200216080)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

Page title: Amazon
HTTP: 200 · readable text: 846 characters

No measurement/rule snippets were extracted. The page may require JavaScript or seller login.

### `amazon-us`

Source: [https://sellercentral.amazon.com/help/hub/reference/external/G1881](https://sellercentral.amazon.com/help/hub/reference/external/G1881)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

Page title: Amazon
HTTP: 200 · readable text: 937 characters

No measurement/rule snippets were extracted. The page may require JavaScript or seller login.

### `amazon-de`

Source: [https://sellercentral.amazon.de/help/hub/reference/external/G1881?mons_sel_locale=en_DE](https://sellercentral.amazon.de/help/hub/reference/external/G1881?mons_sel_locale=en_DE)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

Page title: Amazon
HTTP: 200 · readable text: 794 characters

No measurement/rule snippets were extracted. The page may require JavaScript or seller login.

### `amazon-es`

Source: [https://sellercentral.amazon.es/help/hub/reference/external/G1881?mons_sel_locale=en_ES](https://sellercentral.amazon.es/help/hub/reference/external/G1881?mons_sel_locale=en_ES)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

Page title: Amazon
HTTP: 200 · readable text: 799 characters

No measurement/rule snippets were extracted. The page may require JavaScript or seller login.

### `amazon-fr`

Source: [https://sellercentral.amazon.fr/help/hub/reference/external/G1881?mons_sel_locale=en_FR](https://sellercentral.amazon.fr/help/hub/reference/external/G1881?mons_sel_locale=en_FR)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

Page title: Amazon
HTTP: 200 · readable text: 799 characters

No measurement/rule snippets were extracted. The page may require JavaScript or seller login.

### `amazon-it`

Source: [https://sellercentral.amazon.it/help/hub/reference/external/G1881?mons_sel_locale=en_IT](https://sellercentral.amazon.it/help/hub/reference/external/G1881?mons_sel_locale=en_IT)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

Page title: Amazon
HTTP: 200 · readable text: 784 characters

No measurement/rule snippets were extracted. The page may require JavaScript or seller login.

### `amazon-nl`

Source: [https://sellercentral.amazon.nl/help/hub/reference/external/G1881](https://sellercentral.amazon.nl/help/hub/reference/external/G1881)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

Page title: Amazon
HTTP: 200 · readable text: 754 characters

No measurement/rule snippets were extracted. The page may require JavaScript or seller login.

### `cdon-nordics`

Source: [https://support.cdon.com/en/support/solutions/articles/206000131834-product-image-guidelines](https://support.cdon.com/en/support/solutions/articles/206000131834-product-image-guidelines)

The source no longer returns readable public image-rule text. This is an access-state change, not evidence that a measurement changed.

Last readable evidence:
- Modified on Wed, 18 Nov at 10:56 AM Our objective is to provide high-quality products to our customers - not only in terms of functionality but also through visually appealing advertising. A key component of any product ad is the image, which is often the first impression a customer gets when clicking on a product. As we all know, first impressions matter, a
- Minimum resolution: 600 x 600 pixels. Images below this resolution will be automatically rejected.

Page title: Product Image Guidelines : Merchant Help Center - CDON
HTTP: 200 · readable text: 2605 characters

Current measurement/rule snippets:
- Modified on Wed, 18 Nov at 10:56 AM Our objective is to provide high-quality products to our customers - not only in terms of functionality but also through visually appealing advertising. A key component of any product ad is the image, which is often the first impression a customer gets when clicking on a product. As we all know, first impressions matter, a
- Minimum resolution: 600 x 600 pixels. Images below this resolution will be automatically rejected.
- Background: All product images must have a white or transparent background.
- Restrictions: Images must not contain watermarks, logos, URLs, borders, or any kind of text.
- Supported formats: PNG and JPEG only. Product accuracy: The image must accurately represent the actual product being sold. Variations in color, pattern, or material are not permitted.
- Product accuracy: The image must accurately represent the actual product being sold. Variations in color, pattern, or material are not permitted.
- Bundled products: If multiple items are sold as a package, all items must be visible in the image. If a multi-pack of identical items is sold, the image should show a single unit.
- Copyright compliance: As a merchant, you must either own the copyright to the images used or have explicit rights to use them for commercial purposes.

### `ebay-uk`

Source: [https://www.ebay.co.uk/help/selling/listings/adding-pictures-listings?id=4148](https://www.ebay.co.uk/help/selling/listings/adding-pictures-listings?id=4148)

The source no longer returns readable public image-rule text. This is an access-state change, not evidence that a measurement changed.

Page title: Security measure | eBay eBay Home
HTTP: 200 · readable text: 506 characters

No measurement/rule snippets were extracted. The page may require JavaScript or seller login.

### `ebay-us`

Source: [https://www.ebay.com/sellercenter/listings/photo-tips](https://www.ebay.com/sellercenter/listings/photo-tips)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

```diff
--- previous evidence snippets
+++ current evidence snippets
@@ -1,2 +1,12 @@
 Make sure your photos don’t appear blurry or pixelated. Images need a minimum resolution of 500 x 500 pixels, but we recommend 1600 x 1600.
 Make sure your photos don’t appear blurry or pixelated. Images need a minimum resolution of 500 x 500 pixels, but we recommend at least 1600 x 1600.
+Choose the right background Your photos make a big difference
+Keep your background uncluttered Photograph your items in an uncluttered space, against a white/neutral background to make them stand out.
+Photograph your items in an uncluttered space, against a white/neutral background to make them stand out.
+Don’t add text, artwork, logos, or watermarks to your photos. It can prevent your images from showing up in third-party search results.
+Choose the right background No studio backdrop? No problem. Our in-app photo tools give you multiple options to replace your photos’ backgrounds to help your items stand out.
+No studio backdrop? No problem. Our in-app photo tools give you multiple options to replace your photos’ backgrounds to help your items stand out.
+White background A plain white background is always a safe choice. It lets your item take center stage without any distractions.
+A plain white background is always a safe choice. It lets your item take center stage without any distractions.
+Studio background Choose from a range of solid colored studio-inspired backgrounds. This might be the best option if your item is a light color that won’t stand out against a white background, or if you want to help your item’s colors pop.
+Choose from a range of solid colored studio-inspired backgrounds. This might be the best option if your item is a light color that won’t stand out against a white background, or if you want to help your item’s colors pop.
```

Page title: Take great photos | Seller Center Página inicial do eBay
HTTP: 200 · readable text: 3434 characters

Current measurement/rule snippets:
- Make sure your photos don’t appear blurry or pixelated. Images need a minimum resolution of 500 x 500 pixels, but we recommend 1600 x 1600.
- Make sure your photos don’t appear blurry or pixelated. Images need a minimum resolution of 500 x 500 pixels, but we recommend at least 1600 x 1600.
- Choose the right background Your photos make a big difference
- Keep your background uncluttered Photograph your items in an uncluttered space, against a white/neutral background to make them stand out.
- Photograph your items in an uncluttered space, against a white/neutral background to make them stand out.
- Don’t add text, artwork, logos, or watermarks to your photos. It can prevent your images from showing up in third-party search results.
- Choose the right background No studio backdrop? No problem. Our in-app photo tools give you multiple options to replace your photos’ backgrounds to help your items stand out.
- No studio backdrop? No problem. Our in-app photo tools give you multiple options to replace your photos’ backgrounds to help your items stand out.
- White background A plain white background is always a safe choice. It lets your item take center stage without any distractions.
- A plain white background is always a safe choice. It lets your item take center stage without any distractions.
- Studio background Choose from a range of solid colored studio-inspired backgrounds. This might be the best option if your item is a light color that won’t stand out against a white background, or if you want to help your item’s colors pop.
- Choose from a range of solid colored studio-inspired backgrounds. This might be the best option if your item is a light color that won’t stand out against a white background, or if you want to help your item’s colors pop.

### `kaufland-de`

Source: [https://www.kauflandglobalmarketplace.com/en/seller-university/selling/product-data/product-data-guideline/](https://www.kauflandglobalmarketplace.com/en/seller-university/selling/product-data/product-data-guideline/)

Extracted image-rule evidence changed. Compare the official source and the snippets below before changing any profile.

```diff
--- previous evidence snippets
+++ current evidence snippets
@@ -3,7 +3,10 @@
 Zoom function: minimum of 2048px in height or width Number of images: 5 to 10 pictures from different perspectives/detail shots
 To ensure that our customers are able to use all the features properly, we recommend an image size of at least 2,048px in height or width for all product images. Customers like to use the
 to take a closer look at a product. To do this, you will need to provide an image with a higher resolution than the standard size. Your products are also marketed through other marketing channels. Images are transferred to other services for this purpose. Many social media platforms also recommend a minimum image size of 1200 pixels by 1200 pixels, for examp
+Alternative dispute resolution for consumers (ADR) VAT ID number validation requirement
+a white background, as well as additional images from
+Clear silhouette of the product visible on a white background in the first photo (necessary for Google Shopping, among other things)
+Recommended image sizes Standard size: minimum of 1024px in height or width
 Maximum file size: 10 MB Supported image formats: .png, .jpg, .jpeg, .webp, .tiff, .gif
-We recommend a length of least 150 characters and a maximum of 5,000 characters.
-We recommend that you specify a maximum of 10 keywords that match the product.
-Battery status: The item has a battery status of at least 85%.
+Supported image formats: .png, .jpg, .jpeg, .webp, .tiff, .gif
+zoom function to take a closer look at a product. To do this, you will need to provide an image with a higher resolution than the standard size. Your products are also marketed through other marketing channels. Images are transferred to other services for this purpose. Many social media platforms also recommend a minimum image size of 1200 pixels by 1200 pix
```

Page title: Product Data Guidelines - Kaufland Global Marketplace
HTTP: 200 · readable text: 28850 characters

Current measurement/rule snippets:
- “Bestway ‘Pavilion’ plunge pool, 140 x 140 x 114 cm” Brand clearly visible
- Standard size: minimum of 1024px in height or width Zoom function: minimum of 2048px in height or width
- Zoom function: minimum of 2048px in height or width Number of images: 5 to 10 pictures from different perspectives/detail shots
- To ensure that our customers are able to use all the features properly, we recommend an image size of at least 2,048px in height or width for all product images. Customers like to use the
- to take a closer look at a product. To do this, you will need to provide an image with a higher resolution than the standard size. Your products are also marketed through other marketing channels. Images are transferred to other services for this purpose. Many social media platforms also recommend a minimum image size of 1200 pixels by 1200 pixels, for examp
- Alternative dispute resolution for consumers (ADR) VAT ID number validation requirement
- a white background, as well as additional images from
- Clear silhouette of the product visible on a white background in the first photo (necessary for Google Shopping, among other things)
- Recommended image sizes Standard size: minimum of 1024px in height or width
- Maximum file size: 10 MB Supported image formats: .png, .jpg, .jpeg, .webp, .tiff, .gif
- Supported image formats: .png, .jpg, .jpeg, .webp, .tiff, .gif
- zoom function to take a closer look at a product. To do this, you will need to provide an image with a higher resolution than the standard size. Your products are also marketed through other marketing channels. Images are transferred to other services for this purpose. Many social media platforms also recommend a minimum image size of 1200 pixels by 1200 pix

## Sources requiring access review

- `hepsiburada-tr` — [https://developers.hepsiburada.com/tr/companies/hepsiburada?product=katalog-urun-entegrasyonu&guide=katalog-onemli-bilgiler&view=guide](https://developers.hepsiburada.com/tr/companies/hepsiburada?product=katalog-urun-entegrasyonu&guide=katalog-onemli-bilgiler&view=guide): HTTPError: HTTP Error 403: Forbidden
- `n11-tr` — [https://magazadestek.n11.com/satis-surecleri/excel-ile-urun-yukleme-864](https://magazadestek.n11.com/satis-surecleri/excel-ile-urun-yukleme-864): HTTPError: HTTP Error 403: Forbidden
- `aliexpress-global` — [https://open.aliexpress.com/doc/api.htm](https://open.aliexpress.com/doc/api.htm): page returned little readable text
- `cdon-nordics` — [https://support.cdon.com/en/support/solutions/articles/206000131834-product-image-guidelines](https://support.cdon.com/en/support/solutions/articles/206000131834-product-image-guidelines): page returned little readable text
- `ebay-uk` — [https://www.ebay.co.uk/help/selling/listings/adding-pictures-listings?id=4148](https://www.ebay.co.uk/help/selling/listings/adding-pictures-listings?id=4148): page returned little readable text
- `mercadolivre-br` — [https://www.mercadolivre.com.br/ajuda/Como-tirar-boas-fotos-dos-seus-produtos_805](https://www.mercadolivre.com.br/ajuda/Como-tirar-boas-fotos-dos-seus-produtos_805): HTTPError: HTTP Error 403: Forbidden

## Review checklist

- Open the linked official page and verify whether the change affects a pixel limit, recommendation, zoom threshold, aspect ratio, file format/size, or main-image rule.
- Preserve distinctions between mandatory requirements, recommendations, API field values, legacy guidance, and Pratix working canvases.
- Update only affected profile fields; keep unverified values manual.
- Run `npm test` before merging profile changes.
