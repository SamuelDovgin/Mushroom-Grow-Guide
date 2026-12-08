// Sources for the substrate energy explorer (#substrate-energy): composition tables, yield studies, extension guides
// and grower reports. Same shape as the guide's other source lists, key: [label, url]; content.js merges them into
// `sources`, and the Sources page lists them under their own heading. Label style: 'Journal or publisher · What it is
// (Author Year)'. The page also cites keys from the guide's other lists (spawnRate, hotWaterStraw, limeStraw, pelletTrial,
// substrate, cornellMethods, stages, ncat, straw, masters, ffOysterDiy, ucSpawn, lightWavelength2025, coirBlend,
// lowSterile2026, blueLight2026, greenMoldReview, greenMoldHeat, pasteurizationTrial, pleurotusFactors, ffLionGrain,
// and the three sellers added for the spawn-rate guide table, laMycospherePellets, freshcapLion and ffOysterStraw);
// they are defined there, not here. A seller never goes in this list: a test checks that the Sources page labels none
// of these a seller.
export const energySources = {
  // what substrates and mushrooms are made of
  enInlStraw: ['Idaho National Laboratory · Wheat straw reference material, composition sheet (2016)', 'https://bioenergylibrary.inl.gov/content/uploads/36/2024/12/Reference-Materials_Wheat-Straw_AH-20161128.pdf'],
  enFeedStraw: ['Feedipedia · Wheat straw: composition and digestibility', 'https://www.feedipedia.org/node/12758'],
  enFeedRye: ['Feedipedia · Rye grain: composition and digestibility', 'https://www.feedipedia.org/node/12542'],
  enFeedBran: ['Feedipedia · Wheat bran: composition and digestibility', 'https://www.feedipedia.org/node/726'],
  enFeedSoyHulls: ['Feedipedia · Soybean hulls: composition and digestibility', 'https://www.feedipedia.org/node/719'],
  enRowell2013: ['USDA Forest Products Laboratory · Cell wall chemistry of wood (Rowell et al. 2013)', 'https://research.fs.usda.gov/treesearch/42245'],
  enWhite1987: ['Wood and Fiber Science · Lignin, extractives and the heating value of wood (White 1987)', 'https://wfs.swst.org/index.php/wfs/article/view/721'],
  enCoirPith2013: ['Agricultural Sciences · What raw coir pith is made of (Muthurayar & Dhanarajan 2013)', 'https://doi.org/10.4236/as.2013.45B005'],
  enCornellSubstrate: ['Cornell Waste Management Institute · Lignin and cellulose in compost materials, a table', 'https://compost.css.cornell.edu/calc/lignin.noframes.html'],
  enPennPellets: ['Penn State Extension · Manufacturing fuel pellets from biomass', 'https://extension.psu.edu/manufacturing-fuel-pellets-from-biomass'],
  enBarbaroux2002: ['Tree Physiology · Starch and sugar stored in oak and beech trunks (Barbaroux & Bréda 2002)', 'https://doi.org/10.1093/treephys/22.17.1201'],
  enCoirPith2012: ['CORD · Coir pith composition, and composting it with an oyster fungus (Radhakrishnan et al. 2012)', 'https://journal.coconutcommunity.org/index.php/journalicc/article/download/107/94'],
  enHandbook74: ['USDA Agriculture Handbook 74 · Energy value of foods: heats of combustion (Merrill & Watt)', 'https://ars.usda.gov/ARSUSERFILES/80400535/DATA/CLASSICS/USDA%20HANDBOOK%2074.PDF'],
  enUsdaOyster: ['USDA FoodData Central · Oyster mushrooms, raw: water and nitrogen', 'https://fdc.nal.usda.gov/food-details/1999627/nutrients'],
  enUsdaLion: ['USDA FoodData Central · Lion’s mane mushrooms, raw: water and nitrogen', 'https://fdc.nal.usda.gov/food-details/1999626/nutrients'],
  enUsdaShiitake: ['USDA FoodData Central · Shiitake mushrooms, raw: water and nitrogen', 'https://fdc.nal.usda.gov/food-details/1999628/nutrients'],
  // where the substrate goes
  enTsang1987: ['Applied and Environmental Microbiology · What oyster mycelium removes from wheat straw (Tsang et al. 1987)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC203859'],
  enVanKuijk2016: ['Journal of Animal Science and Biotechnology · Shiitake on wheat straw and wood chips over 12 weeks (van Kuijk et al. 2016)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5034620'],
  enBaars2015: ['Wageningen UR · Dry matter balance of button mushroom crops (Baars et al. 2015)', 'https://edepot.wur.nl/420929'],
  enNoble2024: ['Applied Microbiology and Biotechnology · Nitrogen in button mushroom compost, a review (Noble et al. 2024)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10798912/'],
  enKredics2009: ['Annals of the Faculty of Engineering Hunedoara · How fast green mold strains grow, by temperature (Kredics et al. 2009)', 'https://annals.fih.upt.ro/pdf-full/2009/ANNALS-2009-4-40.pdf'],
  // several species on one recipe
  enZervakis2013: ['BioMed Research International · Four mushrooms on wheat straw and olive mill waste, with growth rates (Zervakis et al. 2013)', 'https://doi.org/10.1155/2013/546830'],
  enLorenzana2023: ['PLOS ONE · Seventeen strains of five mushrooms on one corn stover mix (Lorenzana-Moreno et al. 2023)', 'https://doi.org/10.1371/journal.pone.0286514'],
  enZied2023: ['Microorganisms · Four mushrooms on commercial substrates and what each broke down (Zied et al. 2023)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10142386/'],
  // oyster trials
  enShrestha2021: ['Agraarteadus · Steam, hot water and chemical treatment of rice straw for oyster (Shrestha et al. 2021)', 'https://doi.org/10.15159/jas.21.03'],
  enAbouFayssal2020: ['Scientifica · Oyster on wheat straw and olive pruning residues (Abou Fayssal et al. 2020)', 'https://doi.org/10.1155/2020/3950357'],
  enMiskiewicz2025: ['Scientific Reports · Bran and other farm by-products added to oyster straw (Miśkiewicz et al. 2025)', 'https://doi.org/10.1038/s41598-025-26843-y'],
  enGirmay2016: ['AMB Express · Oyster on cotton seed, paper waste, wheat straw and sawdust (Girmay et al. 2016)', 'https://doi.org/10.1186/s13568-016-0265-1'],
  enMyronycheva2017: ['BioResources · Nineteen oyster strains on one straw and sunflower-husk substrate (Myronycheva et al. 2017)', 'https://bioresources.cnr.ncsu.edu/resources/assessment-of-the-growth-and-fruiting-of-19-oyster-mushroom-strains-for-indoor-cultivation-on-lignocellulosic-wastes'],
  enMkhize2017: ['Food Science and Technology · Wheat bran doses on maize stalk for oyster (Mkhize et al. 2017)', 'https://doi.org/10.1590/1678-457X.27216'],
  enRoyse2004: ['Bioresource Technology · Spawn and supplement rates on switchgrass for oyster (Royse et al. 2004)', 'https://doi.org/10.1016/s0960-8524(03)00151-2'],
  enTesfay2020: ['AMB Express · Oyster on waste paper with corn stalk and wheat bran (Tesfay et al. 2020)', 'https://doi.org/10.1186/s13568-020-0945-8'],
  // lion's mane trials
  enAtila2019Lion: ['Scientia Horticulturae · Lion’s mane on six unsupplemented substrates (Atila 2019)', 'https://doi.org/10.1016/j.scienta.2019.108779'],
  enFiglas2007: ['International Journal of Medicinal Mushrooms · Lion’s mane on sunflower seed hulls (Figlas et al. 2007)', 'http://hdl.handle.net/11336/30430'],
  enLu2024: ['Frontiers in Plant Science · A straw and corn cob formula for lion’s mane (Lu et al. 2024)', 'https://doi.org/10.3389/fpls.2024.1436385'],
  enLu2025: ['Horticulturae · Crop straw replacing sawdust for lion’s mane (Lu et al. 2025)', 'https://doi.org/10.3390/horticulturae11101220'],
  enChutimanukul2023: ['Scientific Reports · Rubber and bamboo sawdust for lion’s mane (Chutimanukul et al. 2023)', 'https://doi.org/10.1038/s41598-023-40601-y'],
  enZhang2026: ['Foods · Ginger straw in lion’s mane substrate, with tube growth rates (Zhang et al. 2026)', 'https://doi.org/10.3390/foods15050898'],
  enMishra2026: ['International Journal of Medicinal Mushrooms · Five lion’s mane strains on wheat straw (Mishra et al. 2026)', 'https://doi.org/10.1615/intjmedmushrooms.2026063599'],
  enYang2026: ['Journal of Fungi · Eight Chinese production standards for lion’s mane compared (Yang et al. 2026)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13117637'],
  // shiitake trials
  enAtila2019Shiitake: ['Scientia Horticulturae · Shiitake on five unsupplemented substrates (Atila 2019)', 'https://doi.org/10.1016/j.scienta.2018.10.029'],
  enRoyseSanchez2007: ['Bioresource Technology · Wheat straw in oak sawdust substrate for shiitake (Royse & Sánchez 2007)', 'https://doi.org/10.1016/j.biortech.2006.08.023'],
  enGaitan2014: ['Brazilian Journal of Microbiology · Shiitake on pasteurized wheat straw with supplemented spawn (Gaitán-Hernández et al. 2014)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4166270/'],
  // other mushrooms, for the trends table
  enAkcay2025: ['PLOS ONE · Reishi on oak, beech, straw and husk substrates (Akcay et al. 2025)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12282901/'],
  enJatuwong2026: ['Life · Two wood ear species on rubber sawdust recipes (Jatuwong et al. 2026)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13705923/'],
  enShen2026: ['Open Life Sciences · Wine cap on nine farm and orchard residues (Shen et al. 2026)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12917568/'],
  enSalmones1996: ['Revista Internacional de Contaminación Ambiental · Paddy straw mushroom on farm residues (Salmones et al. 1996)', 'https://www.revistascca.unam.mx/rica/index.php/rica/article/download/31098/28804/67633'],
  // contamination
  enColavolpe2014: ['Brazilian Journal of Microbiology · Which substrate treatments hold back added green mold (Colavolpe et al. 2014)', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4323299/'],
  enGisusi2000: ['Hokkaido Forest Products Research Institute · Bran level, molds and shiitake yield, in Japanese (Gisusi et al. 2000)', 'https://www.hro.or.jp/upload/10675/20014610105.pdf']
};
