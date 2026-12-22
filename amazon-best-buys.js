// Two Amazon listings for each Best Buys row, keyed by the row's catalog pick, with their Amazon star ratings.
// value: the Amazon listing to buy. cheap: the cheapest suitable one found, or 'same' where that is the value one.
// A listing: [ASIN, name, pack, USD cents, stars, ratings, extra], or ['pick', stars, ratings, extra]. Stars are 0
// if unrated, and null where the page showed only how many ratings there were.
// where the listing is the row's catalog pick, which already holds its name, price and link.
// extra, all optional: { units: how many of the row's unit the pack holds, ship: delivery in cents, note,
// priceChecked: an item-specific price date when it differs from the general Amazon check date }.
// Checked in the user's browser and with Amazon's shopping assistant; prices can change with an account and by day.
// The vault vials were rechecked on 2026-12-05 from Amazon pages the user opened and pasted in, and the 5-gallon
// buckets and the syringe pick on 2026-12-06 the same way. Later that day the user found neither bucket listing is Prime,
// and from the pages they pasted next, a three-pack with free delivery became the bucket best value. Those pages
// named it only in a carousel, without its ASIN or stars, so its link is the six-pack size of the same listing. On 2026-12-07
// the 2-gallon pick moved to Lowe’s, so the six-pack that had been the pick became that row’s Amazon best value.
// The step bit was added on 2026-12-22 from the results page the user pasted, which rounds big counts: 4900 is its 4.9K.
// The cart they pasted later that day showed its delivery is free.
export const amazonBestChecked = '2026-12-04';

export const amazonBestBuys = {
  'clear-tote': {
    value: ['B0H9SF8WFZ', '66 qt clear storage bin with lid', '1 bin, 24 × 16 × 13⅞ in', 2580, 4.6, 12, { note: 'Lower than the IKEA tote.' }],
    cheap: ['B0HS7N4YLF', '66 qt latching tote', '1 tote, 24 × 16 × 13⅞ in', 1170, 0, 0, { note: 'Lower than the IKEA tote.' }]
  },
  'sab-covers': {
    value: ['pick', 4.4, 2035, { units: 100 }],
    cheap: ['B0F8T413S3', 'Waterproof disposable shoe covers', '100 covers', 599, 4.2, 94, { units: 100, note: 'The title doesn’t mention an elastic opening; check before buying.' }]
  },
  'hole-saw': {
    value: ['pick', 4.5, 5920],
    cheap: ['B0DRHS67QY', '4 in bi-metal hole saw with arbor', '1 saw, M42 bi-metal', 789, 4.4, 411]
  },
  'sab-bags': {
    value: ['B093WPZF1Y', 'Amazon Basics gallon freezer bags', '90 bags', 970, 4.8, 43392, { units: 90 }],
    cheap: ['pick', 4.8, 477, { units: 20 }]
  },
  'sab-tape': { value: ['B000MVV6AA', 'Scotch Heavy Duty packing tape', '1 roll, 27.7 yd, with dispenser', 399, 4.8, 24031], cheap: 'same' },
  'sab-tent': {
    value: ['pick', 4.4, 358],
    cheap: ['B0D17LD34H', 'Folding still-air box', '35½ × 23½ × 23½ in', 2899, 3.9, 31]
  },
  alcohol: {
    value: ['B073PNYSMP', 'Vi-Jon 70% isopropyl alcohol', '2 × 32 fl oz', 1080, 4.7, 3760, { units: 64 }],
    cheap: ['B0006GBEFS', 'Swan 70% isopropyl alcohol', '16 fl oz', 330, 4.7, 5132, { units: 16 }]
  },
  gloves: { value: ['pick', 4.8, 327, { units: 100 }], cheap: 'same' },
  scalpels: {
    value: ['pick', 4.5, 12173, { units: 10 }],
    cheap: ['B0FB8QV1LM', 'JMU disposable scalpels', '10 × #10, sterile, individually packed', 599, 4.5, 171, { units: 10, note: 'Titled “blades”, but the listing describes plastic handles.' }]
  },
  syringes: {
    value: ['pick', 4.7, 328, { units: 100 }],
    cheap: ['B0DNXH781L', 'Luer-lock syringes, sterile', '100 × 10 mL, individually sealed', 1499, 4.8, 19, { units: 100 }]
  },
  needles: { value: ['pick', 4.8, 1864, { units: 100 }], cheap: 'same' },
  sharps: {
    value: ['pick', 4.7, 12141],
    cheap: ['B0CP9ZV2WB', 'Small sharps container', '1 qt, locking lid', 649, 4.6, 5956]
  },
  'agar-powder': {
    value: ['pick', 4.3, 82, { units: 8 }],
    cheap: ['B0D5MCCZF7', 'Agar agar powder', '6 oz', 949, 4.3, 1625, { units: 6, note: '50¢ less, but about a quarter more per ounce.' }]
  },
  malt: { value: ['pick', 4.7, 1192, { units: 16 }], cheap: 'same' },
  'reusable-dishes': {
    value: ['B0C9551NSZ', 'Vabiooth autoclavable Petri dishes', '10 × 90 mm, vented polycarbonate', 1499, 4.3, 120, { units: 10, note: 'The seller’s $7.99 look-alike takes only 120 °F.' }],
    cheap: 'same'
  },
  dishes: {
    value: ['pick', 4.1, 122, { units: 25 }],
    cheap: ['B09VK7N1JV', 'Sterile vented Petri dishes', '10 × 90 mm', 799, 4.5, 849, { units: 10 }]
  },
  'poured-mea': {
    value: ['B074GFQPRL', 'EZ BioResearch pre-poured malt agar', '10 plates', 2095, 4.1, 911, { units: 10 }],
    cheap: ['B0HS5SKK1F', 'Sterile malt agar plates, 100 mm', '10 plates, each sealed', 1500, 0, 0, { units: 10 }]
  },
  parafilm: {
    value: ['pick', 4.5, 135, { units: 280 }],
    cheap: ['B0F89CSNCC', 'Lab sealing film', '1.2 in × 49 ft', 999, 4.3, 234, { units: 49.25, note: 'A cheaper roll at over four times the price per foot.' }]
  },
  'distilled-water': { value: ['B074J5L82H', '365 by Whole Foods Market distilled water', '1 gal', 159, 4.8, 8977, { note: 'Grocery availability varies by ZIP.' }], cheap: 'same' },
  'pint-jars': {
    value: ['B0DWJWYJ5T', 'Ball wide-mouth pint jars', '12 × 16 oz', 3569, 4.7, 4161, { units: 12 }],
    cheap: ['B094XX6K3S', 'YEBODA wide-mouth pint jars', '12 × 16 oz, lids and bands', 2699, 4.5, 7281, { units: 12, note: 'Marked “frequently returned” and makes no pressure-canning claim.' }]
  },
  'lc-lid': {
    value: ['B0D1GWZJLK', 'Shroomability culture jar lids', '12 metal lids with ports and 0.2 µm filters', 2295, 4.8, 19, { units: 12 }],
    cheap: ['B0FPWFB4PP', 'Polypropylene culture jar lids', '5 lids with ports and 0.22 µm filters', 1299, 4.4, 12, { units: 5 }]
  },
  'injection-ports': {
    value: ['pick', 4.7, 239, { units: 50 }],
    cheap: ['B0FSS7QMBD', 'Self-healing injection ports', '50, 3M adhesive', 899, 5.0, 20, { units: 50 }]
  },
  'lid-filters': {
    value: ['B0BZQFPLQY', 'North Spore stick-on jar filters', '50 × 18 mm, 0.22 µm', 1299, 4.4, 20, { units: 50 }],
    cheap: ['B08T1D3GY2', 'Zonon synthetic filter stickers', '64 × 20 mm, 0.3 µm', 799, 4.7, 977, { units: 64, note: '0.3 µm, a little coarser than 0.22.' }]
  },
  'broth-kit': {
    value: ['B0CS5L48H8', 'Myco Labs Premium XL broth kit', '28 oz in a filtered jar', 2699, 4.1, 111, { units: 28 }],
    cheap: ['B0CHWCMV8W', 'Premium liquid culture kit', '10 oz jar of broth', 2299, 4.2, 310, { units: 10 }]
  },
  'stir-plate': {
    value: ['pick', 4.5, 883],
    cheap: ['B07J59QVGQ', 'ANZESER compact magnetic stirrer', '1 plate with a PTFE stir bar', 1899, 4.5, 2073, { priceChecked: '2026-12-07', note: 'One bar, so a second jar needs more. With a $5.67 ten-pack of bars it comes to $24.66, more than the four-bar set.' }]
  },
  cryovials: {
    value: ['pick', 4.2, 17, { units: 100 }],
    cheap: ['B0BCFVTBNK', 'Biologix 2.0 mL cryovials, bag of 50', '50 vials, silicone gasket, listed autoclavable to 121 °C', 999, 4.2, 17, { units: 50, note: 'The pick’s own vials in a smaller bag, checked December 5: enough for both cultures’ first banks. Its free delivery was quoted two days later than the case of 100.' }]
  },
  slants: { value: ['B0BH575HF9', 'North Spore sterile agar slants', '5 pre-poured slants', 2399, 4.6, 23, { units: 5, note: 'Potato dextrose agar rather than malt.' }], cheap: 'same' },
  'rye-azure': {
    value: ['B000RHVIQG', 'Woodland Gourmet whole rye berries', '25 lb', 4765, 4.7, 1015, { units: 25, note: 'A 30-day low when checked.' }],
    cheap: ['B071W37ZFC', 'CountryMax white proso millet', '10 lb, sold as bird seed', 2199, 4.6, 1065, { units: 10, note: 'Bird seed: make sure it is plain, untreated millet.' }]
  },
  gypsum: {
    value: ['B09RQDB5H1', 'Cz Garden gypsum powder, OMRI listed', '5 lb', 1599, 4.6, 493, { units: 80 }],
    cheap: ['pick', 4.7, 1778, { units: 11 }]
  },
  'integrator-strips': { value: ['B0C41PBHNW', 'McKesson Class 5 steam integrators', '100 strips', 2125, 4.7, 24, { units: 100 }], cheap: 'same' },
  canner: { value: ['pick', 4.7, 4233, { note: 'A 30-day high when checked; the month’s low was $151.63.' }], cheap: 'same' },
  'mason-jars': {
    value: ['B07D9DXFQJ', 'Ball wide-mouth quart jars', '12 × 32 oz', 3339, 4.5, 402, { units: 12 }],
    cheap: ['B0DZ27GQR4', 'Mcupper wide-mouth quart jars', '12 × 32 oz', 3199, 4.7, 509, { units: 12, note: 'Split lids with a silicone gasket and no pressure-canning claim.' }]
  },
  'sterile-grain': {
    value: ['pick', 4.1, 521, { units: 3 }],
    cheap: ['B0CKY8D5HQ', 'Booming Acres sterile grain bag', '3 lb with an injection port and filter', 1300, 3.9, 190, { units: 3, ship: 828 }]
  },
  'rye-bags': {
    value: ['pick', 4.1, 591, { units: 2 }],
    cheap: ['B008K4FE18', 'Sterilized rye berry bag', '1 × 2 lb with an injection port', 1800, 3.7, 156, { units: 1 }]
  },
  'filter-bags': {
    value: ['pick', 4.5, 418, { units: 50 }],
    cheap: ['B085JPLRNV', 'Reinforced filter-patch grow bags', '10 bags, 3 mil, 0.2 µm', 799, 4.4, 426, { units: 10 }]
  },
  bucket: {
    value: ['B06XHFTH7N', 'ePackageSupply food-grade 5-gallon buckets', '3 white pails with gasketed tear-strip lids', 4499, null, 10029, { units: 3, note: 'Free delivery, due December 10–14 when checked. The link opens the six-pack, $62.99 or $10.50 a bucket: choose 3 Pack.' }],
    cheap: ['B0CHL3ZFD8', 'Blue food-grade 5-gallon buckets with lids', '3 pails', 1899, 4.4, 256, { units: 3, ship: 1599, note: 'Not Prime. Reviewers often find the lids very hard to get on and off.' }]
  },
  'bucket-lid': {
    value: ['B08PY9LWKT', 'Meranti food-grade easy-peel lids', '3 white lids for 3½–5 gal pails', 2195, 4.6, 965, { units: 3 }],
    cheap: ['B07GX2GFB9', 'Plain blue bucket lids', '3 lids for 3–6 gal pails', 1688, 5.0, 1, { units: 3 }]
  },
  'bucket-2': {
    value: ['B0G63PHK69', 'MKS Plastics food-grade 2-gallon buckets', '6 white pails, 70 mil, airtight lids', 2499, 4.4, 900, { units: 6, ship: 1399, note: 'The pick until December 7, when four from Lowe’s with lids came to less.' }],
    cheap: ['B0FQFB9P65', 'MKS Plastics 2-gallon food-grade buckets', '4 pails with lids', 2199, 4.3, 564, { units: 4, ship: 999 }]
  },
  'step-bit': {
    value: ['pick', 4.4, 4900, { note: 'Rated as of December 22; Amazon rounds the count. A limited-time deal with free delivery; it usually sells for $9.99.' }],
    cheap: ['B0FNQ2D5W7', 'Uenhoy step drill bit', '1 bit, ¼ to 1⅜ in, ten sizes', 749, 3.5, 23, { priceChecked: '2026-12-22', note: 'Names plastic sheet, but the ratings are few and middling. Rated as of December 22.' }]
  },
  hardwood: { value: ['B0FMSCTH96', 'Kingsford Craftsmoke wood pellets', '20 lb hickory and oak, no added oils', 1357, 4.7, 277, { units: 20 }], cheap: 'same' },
  'clear-bag': {
    value: ['pick', 4.3, 1417, { units: 50 }],
    cheap: ['B01MQGTPC2', 'Hefty clear trash bags', '36 × 30 gal', 1515, 4.7, 9095, { units: 36 }]
  },
  mister: {
    value: ['pick', 4.6, 116479],
    cheap: ['B0DJVR39RF', 'Continuous fine-mist spray bottle', '200 mL', 599, 4.4, 1486]
  },
  'chopped-straw': { value: ['B00H1OEKWW', 'Standlee chopped straw', 'chopped wheat or barley straw', 3692, 4.7, 585], cheap: 'same' },
  n95: { value: ['pick', 4.3, 770, { units: 20 }], cheap: 'same' },
  hygrometer: { value: ['pick', 4.5, 3804, { units: 3 }], cheap: 'same' },
  scale: {
    value: ['pick', 4.6, 178770],
    cheap: ['B0DYNDJ1HR', 'NUTRI FIT digital kitchen scale', 'grams and ounces', 599, 4.6, 12559]
  },
  probe: { value: ['pick', 4.5, 256], cheap: 'same' }
};
