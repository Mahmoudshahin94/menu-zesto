# Zesto product photo prompts

Photo-real cups and desserts for the menu, in the same style as `Gemini_Generated_Image_13n8f913n8f913n8.jpeg`.

## How to use

1. In Gemini, start a chat, **attach `Gemini_logo.png`** (the Zesto logo), and paste one prompt below. Generate one image per prompt.
   - Keep the same chat for all drinks so the cups stay consistent. If a cup comes out different, say "same cup style as before".
2. Save each image into the `cup-photos/` folder, named **exactly** with the key shown (for example `hot_1.png`). PNG, JPG or WEBP all work.
3. Tell Claude, or run it yourself:
   ```bash
   npm run cups:import
   npm run seed:db
   ```
   The import removes the background automatically (macOS subject cut-out), fits the image to the card and loads it into the dev menu.
   Add `-- --logo` (`npm run cups:import -- --logo`) only if Gemini left the logo off; it then stamps the logo on the cup.
   Desserts get a small Zesto badge automatically.

You don't have to do all 33 at once. Any item without a photo keeps its illustrated cup.

## Prompts

### Hot Drinks — مشروبات ساخنة

**`hot_1`** — Hot Lotus Latte / لاتيه اللوتس الساخن

```text
Professional product photo for a café menu. A glossy deep-red paper takeaway cup, open top, piled with whipped cream, caramel drizzle and a Lotus Biscoff biscuit standing in the cream. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`hot_2`** — Dark Hot Chocolate / شوكولاتة داكنة

```text
Professional product photo for a café menu. A glossy deep-red paper takeaway cup, open top showing rich dark hot chocolate with a thin chocolate rim. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`hot_3`** — Sugar-Free Italian Hot Chocolate / هوت شوكليت إيطالي بدون سكر

```text
Professional product photo for a café menu. A glossy deep-red paper takeaway cup with a white plastic lid (sugar-free Italian hot chocolate). Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`hot_4`** — Italian Hot Chocolate / شوكولاتة إيطالية

```text
Professional product photo for a café menu. A glossy deep-red paper takeaway cup, open top, thick Italian hot chocolate topped with a swirl of whipped cream and chocolate shavings. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`hot_5`** — Pistachio Latte / لاتيه فستق حلبي

```text
Professional product photo for a café menu. A glossy deep-red paper takeaway cup, open top, whipped cream sprinkled with crushed green pistachios. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`hot_6`** — Gingerbread Latte / لاتيه جينجر بريد

```text
Professional product photo for a café menu. A glossy deep-red paper takeaway cup, open top, whipped cream with caramel drizzle, cinnamon dust and a tiny gingerbread-man cookie. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`hot_7`** — Hazelnut Caramel / كراميل بالبندق

```text
Professional product photo for a café menu. A glossy deep-red paper takeaway cup, open top, whipped cream with caramel drizzle and chopped toasted hazelnuts. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`hot_8`** — White Chocolate Raspberry / شوكولاتة بيضاء بالتوت البري

```text
Professional product photo for a café menu. A glossy deep-red paper takeaway cup, open top, whipped cream with white-chocolate curls and raspberry sauce drizzle. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`hot_9`** — Cappuccino / كابتشينو

```text
Professional product photo for a café menu. A plain white paper takeaway cup, open top showing cappuccino foam with heart latte art. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`hot_10`** — Spanish Latte / سبانش لاتيه

```text
Professional product photo for a café menu. A plain white paper takeaway cup, open top showing a creamy Spanish latte with latte art. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

### Espresso Shots — قهوة اسبريسو شوت

**`espresso_1`** — Brazilian Espresso / إسبريسو برازيلي

```text
Professional product photo for a café menu. A white ceramic espresso cup on a matching white saucer, filled with Brazilian espresso with thick golden crema. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`espresso_2`** — Colombian Espresso / إسبريسو كولومبي

```text
Professional product photo for a café menu. A white ceramic espresso cup on a matching white saucer, filled with Colombian espresso with thick golden crema. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`espresso_3`** — Brazilian Americano / أمريكانو برازيلي

```text
Professional product photo for a café menu. A plain white paper takeaway cup with a white plastic lid (Brazilian Americano). Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`espresso_4`** — Colombian Americano / أمريكانو كولومبي

```text
Professional product photo for a café menu. A plain white paper takeaway cup with a white plastic lid (Colombian Americano). Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`espresso_5`** — Turkish Coffee / قهوة تركية

```text
Professional product photo for a café menu. A small white ceramic Turkish coffee cup on a saucer, dark coffee with fine foam on top. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`espresso_6`** — Cortado / كورتادو

```text
Professional product photo for a café menu. A short clear glass of cortado, espresso and a little steamed milk in layers. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

### Iced Coffee — قهوة مثلجة

**`iced_1`** — Iced Latte / آيس لاتيه

```text
Professional product photo for a café menu. A clear plastic takeaway cup with flat lid and purple straw, iced latte with milk and espresso swirling over ice. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`iced_2`** — Iced Spanish Latte / آيس سبانش لاتيه

```text
Professional product photo for a café menu. A clear plastic takeaway cup with flat lid and purple straw, iced Spanish latte, creamy beige with ice cubes. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`iced_3`** — Iced Caramel Macchiato / آيس كراميل ماكياتو

```text
Professional product photo for a café menu. A clear plastic takeaway cup with flat lid and purple straw, iced caramel macchiato with caramel drizzle on the inside walls. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`iced_4`** — Iced Pistachio Latte / آيس لاتيه بالفستق

```text
Professional product photo for a café menu. A clear plastic takeaway cup with flat lid and green straw, iced pistachio latte, pale green milk layer over espresso and ice. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`iced_5`** — Cold Brew / كولد برو

```text
Professional product photo for a café menu. A clear plastic takeaway cup with flat lid and black straw, dark cold brew coffee over ice. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

### Frappe & Shakes — فرابيه وميلك شيك

**`frappe_1`** — Caramel Frappe / فرابيه كراميل

```text
Professional product photo for a café menu. A clear plastic takeaway cup with dome lid and purple straw, caramel frappe with whipped cream and caramel drizzle. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`frappe_2`** — Mocha Frappe / فرابيه موكا

```text
Professional product photo for a café menu. A clear plastic takeaway cup with dome lid and purple straw, mocha frappe with whipped cream and chocolate drizzle. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`frappe_3`** — Oreo Milkshake / ميلك شيك أوريو

```text
Professional product photo for a café menu. A clear plastic takeaway cup with dome lid and purple straw, Oreo milkshake, cookies-and-cream with crushed Oreo on whipped cream. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`frappe_4`** — Lotus Milkshake / ميلك شيك لوتس

```text
Professional product photo for a café menu. A clear plastic takeaway cup with dome lid and purple straw, Lotus milkshake with whipped cream, Lotus crumbs and a Biscoff biscuit. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

### Refreshers — مشروبات منعشة

**`fresh_1`** — Mint Lemonade / ليموناضة بالنعناع

```text
Professional product photo for a café menu. A clear plastic takeaway cup without lid, mint lemonade with ice, lemon slice on the rim and fresh mint leaves, yellow straw. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

**`fresh_2`** — Fresh Orange Juice / عصير برتقال طازج

```text
Professional product photo for a café menu. A clear plastic takeaway cup without lid, fresh orange juice with ice and an orange slice on the rim, yellow straw. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. Print the attached round purple ZESTO logo clearly on the front middle of the cup. No hands, no other objects, no text.
```

### Desserts — حلويات

**`desserts_1`** — Gingerbread Cake / كيكة جينجر بريد

```text
Professional product photo for a café menu. A slice of gingerbread layer cake with cream-cheese frosting on a small white plate. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. No hands, no other objects, no text.
```

**`desserts_2`** — Date Cake / كيكة التمر

```text
Professional product photo for a café menu. A round moist date cake topped with whole dates and walnuts on a small white plate. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. No hands, no other objects, no text.
```

**`desserts_3`** — Chocolate Cake / كيكة الشوكولاتة

```text
Professional product photo for a café menu. A slice of chocolate layer cake with chocolate ganache drip on a small white plate. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. No hands, no other objects, no text.
```

**`desserts_4`** — Cookies / كوكيز

```text
Professional product photo for a café menu. Two large chocolate-chip cookies stacked. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. No hands, no other objects, no text.
```

**`desserts_5`** — Donuts / دونات

```text
Professional product photo for a café menu. A glazed donut with pink icing and colourful sprinkles. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. No hands, no other objects, no text.
```

**`desserts_6`** — Brownie / براوني

```text
Professional product photo for a café menu. A square fudgy chocolate brownie with a crackly top on a small white plate. Front view at eye level, the whole item fully visible and centred with space around it, plain pure white background, soft studio lighting, soft shadow underneath, photorealistic, square 1:1, high resolution. No hands, no other objects, no text.
```
