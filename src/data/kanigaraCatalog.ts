import type { CatalogGroup, CatalogItem } from '../types/nursery.ts';

type RawTuple = [
  page: number,
  col: number,
  group: CatalogGroup,
  latinName: string,
  name: string,
  englishName: string,
  defaultNormalPrice: number,
  defaultUnit: string,
];

const RAW_CATALOG: RawTuple[] = [
  // KATALOG POHON (Pages 7 - 33)
  [7, 1, 'Pohon', 'Alstonia angustiloba', 'Pulai Darat Pulai Hitam', 'Pulai Tree', 450000, 'Planter Bag 50L'],
  [7, 2, 'Pohon', 'Alstonia scholaris', 'Pulai Gading', "Devil's Tree", 520000, 'Planter Bag 50L'],
  [7, 3, 'Pohon', 'Amherstia nobilis', 'Bunga Ratu', 'Pride of Burma', 650000, 'Planter Bag 50L'],
  [7, 4, 'Pohon', 'Antidesma bunius', 'Buni', 'Chinese Laurel', 350000, 'Planter Bag 35L'],
  [7, 5, 'Pohon', 'Araucaria heterophylla', 'Cemara Norfolk', 'Norfolk Island Pine', 420000, 'Planter Bag 40L'],

  [8, 1, 'Pohon', 'Artocarpus altilis', 'Sukun', 'Breadfruit', 280000, 'Planter Bag 35L'],
  [8, 2, 'Pohon', 'Artocarpus heterophyllus', 'Nangka Mini Madu', 'Jackfruit', 260000, 'Planter Bag 35L'],
  [8, 3, 'Pohon', 'Barringtonia asiatica', 'Keben Pohon Perdamaian', 'Barringtonia', 390000, 'Planter Bag 40L'],
  [8, 4, 'Pohon', 'Bauhinia blakeana', 'Bunga Kupu-Kupu', 'Hong Kong Orchid Tree', 340000, 'Planter Bag 40L'],
  [8, 5, 'Pohon', 'Brownea grandiceps', 'Bunga Lampion', 'Rose of Venezuela', 480000, 'Planter Bag 40L'],

  [9, 1, 'Pohon', 'Caesalpinia pulcherrima', 'Bunga Merak', 'Peacock Flower', 180000, 'Polybag 35cm'],
  [9, 2, 'Pohon', "Callistemon viminalis 'prolific'", 'Sikat Botol', 'Bottlebrush Plant', 290000, 'Planter Bag 35L'],
  [9, 3, 'Pohon', 'Calophyllum inophyllum', 'Nyamplung', 'Alexandrian Laurel', 360000, 'Planter Bag 40L'],
  [9, 4, 'Pohon', 'Cassia fistula', 'Tengguli', 'Golden Shower Tree', 410000, 'Planter Bag 50L'],
  [9, 5, 'Pohon', 'Cassia siamea', 'Johar', 'Kassod Tree', 240000, 'Polybag 35cm'],

  [10, 1, 'Pohon', 'Casuarina junghuhniana', 'Cemara Angin', 'Mountain Ru', 260000, 'Planter Bag 35L'],
  [10, 2, 'Pohon', 'Casuarina sumatrana', 'Cemara Balon', 'Sumatran Ru', 320000, 'Planter Bag 35L'],
  [10, 3, 'Pohon', 'Cestrum nocturnum', 'Arumdalu', 'Lady of the Night', 145000, 'Pot 30cm'],
  [10, 4, 'Pohon', 'Chamedoria', 'Palem Komodoria', 'Cascade Palm', 275000, 'Planter Bag 35L'],
  [10, 5, 'Pohon', 'Cinnamomum iners', 'Kayu Manis', 'Wild Cinnamon', 310000, 'Planter Bag 40L'],

  [11, 1, 'Pohon', 'Citrus hystrix', 'Jeruk Purut', 'Kaffir Lime', 150000, 'Polybag 30cm'],
  [11, 2, 'Pohon', 'Coccoloba uvifera', 'Anggur Laut', 'Sea Grape', 380000, 'Planter Bag 40L'],
  [11, 3, 'Pohon', 'Cochlospermum religiosum', 'Buttercup', 'Buttercup Tree', 420000, 'Planter Bag 40L'],
  [11, 4, 'Pohon', 'Cordia subcordata', 'Jati Emas', 'Kou', 450000, 'Planter Bag 50L'],
  [11, 5, 'Pohon', 'Cordyline australis', 'Pandan Bali', 'Cabbage Tree', 390000, 'Planter Bag 40L'],

  [12, 1, 'Pohon', 'Couroupita guianensis', 'Cannonball', 'Cannon Ball Tree', 540000, 'Planter Bag 50L'],
  [12, 2, 'Pohon', 'Crescentia cujete', 'Maja Berenuk', 'Calabash', 310000, 'Planter Bag 40L'],
  [12, 3, 'Pohon', 'Cycas revoluta', 'Sikas Halus', 'Sago Palm', 480000, 'Pot 35cm'],
  [12, 4, 'Pohon', 'Cycas rumphii', 'Pakis Haji', 'Queen Sago Palm', 460000, 'Planter Bag 40L'],
  [12, 5, 'Pohon', 'Cynometra cauliflora', 'Nam-nam', 'Nam-Nam', 290000, 'Planter Bag 35L'],

  [13, 1, 'Pohon', 'Cynometra mannii', 'Cynometra', 'Cynometra', 340000, 'Planter Bag 40L'],
  [13, 2, 'Pohon', 'Cyrtostachys renda', 'Palem Merah', 'Sealing-wax Palm', 550000, 'Planter Bag 50L'],
  [13, 3, 'Pohon', 'Dalbergia latifolia', 'Sonokeling', 'Indian Rosewood', 420000, 'Planter Bag 50L'],
  [13, 4, 'Pohon', 'Delonix regia', 'Flamboyan', 'Royal Poinciana', 390000, 'Planter Bag 50L'],
  [13, 5, 'Pohon', 'Dillenia indica', 'Sempur Bunga Putih', 'Elephant Apple', 370000, 'Planter Bag 40L'],

  [14, 1, 'Pohon', 'Diospyros celebica', 'Kayu Hitam', 'Indonesia Dark Wood Ebony', 490000, 'Planter Bag 50L'],
  [14, 2, 'Pohon', 'Diospyros discolor', 'Bisbul', 'Butter Fruit', 330000, 'Planter Bag 40L'],
  [14, 3, 'Pohon', 'Dracaena marginata', 'Manggar', 'The Dragon Tree', 280000, 'Planter Bag 35L'],
  [14, 4, 'Pohon', 'Dracaena reflexa', 'Song of Jamaica', 'Song of Jamaica', 260000, 'Pot 30cm'],
  [14, 5, 'Pohon', 'Dracaena reflexa', 'Song of India', 'Song of India', 265000, 'Pot 30cm'],

  [15, 1, 'Pohon', "Durio zibethinus 'hitam'", 'Durian Hitam', 'Black Durian', 360000, 'Planter Bag 40L'],
  [15, 2, 'Pohon', "Durio zibethinus 'musang king'", 'Durian Musang King', 'Durian Musang King', 380000, 'Planter Bag 40L'],
  [15, 3, 'Pohon', 'Dypsis lutescens', 'Palem Kuning', 'Yellow Cane Palm', 240000, 'Planter Bag 35L'],
  [15, 4, 'Pohon', 'Elaeocarpus grandiflorus', 'Anyang-anyang', 'Fairy Petticoat', 340000, 'Planter Bag 40L'],
  [15, 5, 'Pohon', 'Erythrina crista', 'Galli Dadap Merah', 'Cockspur Coral Tree', 375000, 'Planter Bag 40L'],

  [16, 1, 'Pohon', 'Eucalyptus deglupta', 'Rainbow Tree', 'Rainbow Eucalyptus', 440000, 'Planter Bag 50L'],
  [16, 2, 'Pohon', 'Eugenia jamaica', 'Jambu Jamaica', 'Bol Jamaica Jambu', 250000, 'Planter Bag 35L'],
  [16, 3, 'Pohon', 'Ficus benghalensis', 'Beringin India', 'Indian Banyan', 510000, 'Planter Bag 50L'],
  [16, 4, 'Pohon', "Ficus elastica 'sylvie'", 'Karet Variegata', 'Variegated Rubber Tree', 295000, 'Planter Bag 35L'],
  [16, 5, 'Pohon', "Ficus longifolia 'sabre'", 'Beringin Keraton', 'Narrow Leaf Fig', 380000, 'Planter Bag 40L'],

  [17, 1, 'Pohon', 'Ficus lyrata', 'Biola Cantik', 'Fiddle-leaf Fig', 320000, 'Pot 35cm'],
  [17, 2, 'Pohon', 'Ficus religiosa', 'Bodhi', 'Sacred Fig Tree', 450000, 'Planter Bag 50L'],
  [17, 3, 'Pohon', 'Filicium decipiens', 'Kiara Payung', 'Fern Tree', 310000, 'Planter Bag 40L'],
  [17, 4, 'Pohon', 'Flacourtia inermis', 'Lobi-Lobi', 'Batoko Plum', 270000, 'Planter Bag 35L'],
  [17, 5, 'Pohon', 'Fagraea fragrans', 'Tembesu', 'Tembusu', 420000, 'Planter Bag 50L'],

  [18, 1, 'Pohon', 'Garcinia subelliptica', 'Fukugi', 'Fukugi', 360000, 'Planter Bag 40L'],
  [18, 2, 'Pohon', 'Gardenia carinata', 'Gardenia Bunga Kuning', 'Golden Gardenia', 285000, 'Planter Bag 35L'],
  [18, 3, 'Pohon', 'Grevillea banksii forsteri', 'Grevillea Banksii', 'Red Silky Oak', 340000, 'Planter Bag 40L'],
  [18, 4, 'Pohon', 'Hibiscus rosa sinensis', 'Kembang Sepatu', 'Chinese Hibiscus', 135000, 'Polybag 30cm'],
  [18, 5, 'Pohon', "Hibiscus tiliaceus 'maroon'", 'Waru Ungu', 'Red Cottonwood Tree', 290000, 'Planter Bag 35L'],

  [19, 1, 'Pohon', 'Jacaranda mimosifolia', 'Jacaranda', 'Jacaranda', 480000, 'Planter Bag 50L'],
  [19, 2, 'Pohon', 'Jatropha sp', 'Batavia Merah', 'Peregrina', 220000, 'Planter Bag 35L'],
  [19, 3, 'Pohon', 'Khaya senegalensis', 'Kaya Senegal', 'Senegal Mahogany', 380000, 'Planter Bag 50L'],
  [19, 4, 'Pohon', 'Kigelia pinnata', 'Pohon Sosis', 'Sausage Tree', 460000, 'Planter Bag 50L'],
  [19, 5, 'Pohon', "Lagerstroemia indica 'pink'", 'Bungur Sakura Pink', 'Crepe Myrtle', 360000, 'Planter Bag 40L'],

  [20, 1, 'Pohon', 'Lagerstroemia speciosa', 'Bungur', 'Pride of India', 340000, 'Planter Bag 40L'],
  [20, 2, 'Pohon', 'Licuala grandis', 'Palem Kol', 'Grosse Licuala Palm', 295000, 'Pot 35cm'],
  [20, 3, 'Pohon', 'Magnolia little gem', 'Magnolia Little Gem', 'Magnolia Little Gem', 580000, 'Planter Bag 50L'],
  [20, 4, 'Pohon', "Mangifera indica 'agrimania'", 'Mangga Agrimania', 'Agrimania Mango', 260000, 'Planter Bag 35L'],
  [20, 5, 'Pohon', "Mangifera indica 'chokanan'", 'Mangga Chokanan', 'Chokanan Mango', 250000, 'Planter Bag 35L'],

  [21, 1, 'Pohon', "Mangifera indica 'kyojai'", 'Mangga Kyojai', 'Kyojai Mango', 265000, 'Planter Bag 35L'],
  [21, 2, 'Pohon', "Mangifera indica 'manalagi'", 'Mangga Manalagi', 'Manalagi Mango', 240000, 'Planter Bag 35L'],
  [21, 3, 'Pohon', "Mangifera indica 'okyong'", 'Mangga Okyong', 'Okyong Mango', 255000, 'Planter Bag 35L'],
  [21, 4, 'Pohon', "Mangifera indica 'yuwen'", 'Mangga Yuwen', 'Yuwen Mango', 275000, 'Planter Bag 35L'],
  [21, 5, 'Pohon', 'Mangifera kemanga', 'Kemang', 'Kemang', 245000, 'Planter Bag 35L'],

  [22, 1, 'Pohon', 'Manglietia glauca', 'Cempaka Manglid', 'Chempaka', 350000, 'Planter Bag 40L'],
  [22, 2, 'Pohon', 'Manilkara kauki', 'Sawo Kecik', 'Javanese Sapodilla', 380000, 'Planter Bag 40L'],
  [22, 3, 'Pohon', 'Maniltoa gemmipara', 'Bunga Sapu Tangan', 'Handkerchief Tree', 440000, 'Planter Bag 50L'],
  [22, 4, 'Pohon', 'Melaleuca bracteata', 'Melaluca Revolution Gold', 'Golden Tea Tree', 290000, 'Planter Bag 35L'],
  [22, 5, 'Pohon', 'Melaleuca leucadendra', 'Kayu Putih', 'Cajeput Oil Tree', 310000, 'Planter Bag 40L'],

  [23, 1, 'Pohon', 'Mesua ferrea', 'Nagasari', 'Ceylon Ironwood', 390000, 'Planter Bag 40L'],
  [23, 2, 'Pohon', "Michelia champaca 'alba'", 'Cempaka Putih', 'White Champaca', 320000, 'Planter Bag 40L'],
  [23, 3, 'Pohon', "Michelia champaca 'yellow'", 'Cempaka Kuning', 'Yellow Champaca', 330000, 'Planter Bag 40L'],
  [23, 4, 'Pohon', 'Millingtonia hortensis', 'Pohon Gabus India', 'Indian Cork-Tree', 360000, 'Planter Bag 40L'],
  [23, 5, 'Pohon', 'Mimusops elengi', 'Tanjung', 'Spanish Cherry', 350000, 'Planter Bag 40L'],

  [24, 1, 'Pohon', 'Moringa oleifera', 'Kelor', 'Horse-radish Tree', 175000, 'Polybag 30cm'],
  [24, 2, 'Pohon', "Mussaenda pubescens 'pink'", 'Nusa Indah Pink', 'Pink Mussaenda', 185000, 'Polybag 30cm'],
  [24, 3, 'Pohon', "Mussaenda pubescens 'white'", 'Nusa Indah White', 'White Mussaenda', 185000, 'Polybag 30cm'],
  [24, 4, 'Pohon', 'Myrciaria cauliflora', 'Anggur Brazil, Kupa', 'Brazilian Grape Tree', 390000, 'Planter Bag 40L'],
  [24, 5, 'Pohon', 'Myristica fragrans', 'Pala', 'Nutmeg', 290000, 'Planter Bag 35L'],

  [25, 1, 'Pohon', 'Nephelium lappaceum binjai', 'Rambutan Binjai', 'Rambutan', 240000, 'Planter Bag 35L'],
  [25, 2, 'Pohon', "Nephelium longana 'diamond river'", 'Lengkeng Diamond River', 'Diamond River Longan', 270000, 'Planter Bag 35L'],
  [25, 3, 'Pohon', "Nephelium longana 'puangray'", 'Lengkeng Puangray', 'Puangray Longan', 280000, 'Planter Bag 35L'],
  [25, 4, 'Pohon', 'Nerium oleander', 'Bunga Mentega', 'Oleander', 195000, 'Planter Bag 30L'],
  [25, 5, 'Pohon', 'Ochna kirkii', 'Mickey Mouse Dakocan', 'Mickey Mouse Plant', 210000, 'Polybag 30cm'],

  [26, 1, 'Pohon', 'Palaquium oxleyanum', 'Kayu Nyatoh', 'Nyatoh Puteh', 390000, 'Planter Bag 50L'],
  [26, 2, 'Pohon', 'Peltophorum pterocarpum', 'Peltophorum', 'Yellow Flame', 370000, 'Planter Bag 40L'],
  [26, 3, 'Pohon', 'Phoenix canariensis', 'Palm Canariensis', 'Canary Island Date Palm', 750000, 'Planter Bag 75L'],
  [26, 4, 'Pohon', 'Phoenix roebelenii', 'Palm Phoenix', 'Pygmy Date Palm', 460000, 'Planter Bag 50L'],
  [26, 5, 'Pohon', 'Phoenix sylvestris', 'Phoenix Sylvestris', 'India Date Palm', 680000, 'Planter Bag 75L'],

  [27, 1, 'Pohon', 'Pinus merkusii', 'Pinus', 'Pine', 350000, 'Planter Bag 40L'],
  [27, 2, 'Pohon', 'Pisonia alba', 'Kol Banda', 'Lettuce Tree', 240000, 'Planter Bag 35L'],
  [27, 3, 'Pohon', 'Plumeria sp', 'Kamboja Kuning', 'Yellow Frangipani', 380000, 'Planter Bag 40L'],
  [27, 4, 'Pohon', 'Plumeria sp', 'Kamboja Merah', 'Red Frangipani', 390000, 'Planter Bag 40L'],
  [27, 5, 'Pohon', 'Plumeria sp', 'Kamboja Pink', 'Pink Frangipani', 390000, 'Planter Bag 40L'],

  [28, 1, 'Pohon', 'Plumeria sp', 'Kamboja Putih', 'White Frangipani', 375000, 'Planter Bag 40L'],
  [28, 2, 'Pohon', 'Podocarpus macrophyllus', 'Lohansung', 'Buddhist Pine', 450000, 'Planter Bag 40L'],
  [28, 3, 'Pohon', 'Polyalthia longifolia var. pendula', 'Glodokan Tiang', 'Mast Tree', 290000, 'Planter Bag 40L'],
  [28, 4, 'Pohon', 'Pometia pinnata', 'Matoa', 'Fijian Longan', 285000, 'Planter Bag 35L'],
  [28, 5, 'Pohon', 'Ptychosperma macarthurii', 'Palem Jepang', 'MacArthur Palm', 340000, 'Planter Bag 40L'],

  [29, 1, 'Pohon', 'Punica granatum', 'Delima', 'Pomegranate', 260000, 'Planter Bag 35L'],
  [29, 2, 'Pohon', 'Rhapis excelsa', 'Palem Wregu', 'Lady Palm', 275000, 'Pot 35cm'],
  [29, 3, 'Pohon', 'Salix babylonica', 'Janda Merana', 'Weeping Willow', 420000, 'Planter Bag 50L'],
  [29, 4, 'Pohon', 'Samanea saman', 'Trembesi', 'Rain Tree', 360000, 'Planter Bag 50L'],
  [29, 5, 'Pohon', 'Sandoricum koetjape', 'Kecapi', 'Santol', 280000, 'Planter Bag 35L'],

  [30, 1, 'Pohon', 'Saraca indica', 'Asoka Bunga Orange', 'Sorrowless Tree', 390000, 'Planter Bag 40L'],
  [30, 2, 'Pohon', 'Schizolobium parahyba', 'Parahiba Tower Tree', 'Brazilian Fern Tree', 460000, 'Planter Bag 50L'],
  [30, 3, 'Pohon', 'Spathodea campanulata', 'Kecrutan', 'African Tulip Tree', 350000, 'Planter Bag 40L'],
  [30, 4, 'Pohon', 'Swietenia macrophylla', 'Mahoni', 'Honduras Mahogany', 310000, 'Planter Bag 40L'],
  [30, 5, 'Pohon', 'Syzygium oleina', 'Pucuk Merah', 'Kelat Oil', 225000, 'Planter Bag 35L'],

  [31, 1, 'Pohon', 'Syzygium polyanthum', 'Salam', 'Indonesian Bayleaf', 195000, 'Polybag 30cm'],
  [31, 2, 'Pohon', 'Tabebuia argentea', 'Tabebuia Kuning', 'Tree of Gold', 420000, 'Planter Bag 50L'],
  [31, 3, 'Pohon', 'Tabebuia haemantha', 'Tabebuia Merah', 'Blood-Red Trumpet Tree', 430000, 'Planter Bag 50L'],
  [31, 4, 'Pohon', 'Tabebuia pagoda', 'Tabebuia Pagoda', 'Trumpet Tree', 410000, 'Planter Bag 50L'],
  [31, 5, 'Pohon', 'Tabebuia pallida', 'Tabebuia Bunga Pink Daun Kecil', 'Cuban Pink Trumpet Tree', 425000, 'Planter Bag 50L'],

  [32, 1, 'Pohon', 'Tabebuia rosea', 'Tabebuia Bunga Pink', 'Trumpet Tree', 450000, 'Planter Bag 50L'],
  [32, 2, 'Pohon', 'Tamarindus indica', 'Asam', 'Tamarind', 390000, 'Planter Bag 50L'],
  [32, 3, 'Pohon', 'Tecoma stans', 'Bunga Terompet Kuning', 'Golden Bells', 260000, 'Planter Bag 35L'],
  [32, 4, 'Pohon', 'Terminalia catappa', 'Ketapang Laut', 'Sea Almond', 340000, 'Planter Bag 40L'],
  [32, 5, 'Pohon', 'Terminalia mantaly', 'Ketapang Kencana', 'Madagascar Almond', 360000, 'Planter Bag 50L'],

  [33, 1, 'Pohon', "Terminalia mantaly 'variegata'", 'Ketapang Kencana Variegata', 'Variegated Madagascar Almond', 490000, 'Planter Bag 50L'],
  [33, 2, 'Pohon', 'Veitchia merrillii', 'Palem Putri', 'Manila Palm', 380000, 'Planter Bag 50L'],
  [33, 3, 'Pohon', 'Wodyetia bifurcata', 'Palem Ekor Tupai', 'Foxtail Palm', 460000, 'Planter Bag 50L'],
  [33, 4, 'Pohon', 'Xanthostemon chrysanthus', 'Golden Penda', 'Golden Penda', 410000, 'Planter Bag 40L'],
  [33, 5, 'Pohon', 'Yucca elephantipes', 'Yucca Hijau', 'Spineless Yucca', 320000, 'Planter Bag 35L'],

  // KATALOG SEMAK (Pages 35 - 64)
  [35, 1, 'Semak', 'Acalypha wilkesiana red', 'Acalypha Daun Merah', 'Fire Dragon', 45000, 'Polybag 20cm'],
  [35, 2, 'Semak', 'Acorus variegata', 'Acorus Daun Variegata', 'Variegated Sweet Flag', 35000, 'Polybag 18cm'],
  [35, 3, 'Semak', 'Agave sp', 'Agave', 'Agave', 95000, 'Pot 25cm'],
  [35, 4, 'Semak', 'Aglaia duperreana', 'Chulan Daun Kecil (Wangi)', 'The Dwarf Chinese Perfume Plant', 85000, 'Pot 22cm'],
  [35, 5, 'Semak', 'Aglaia odorata', 'Chulan Daun Besar (Wangi)', 'Chinese Perfume Plant', 90000, 'Pot 22cm'],

  [36, 1, 'Semak', 'Aglaonema actynophylla', 'Sri Rejeki Daun Panjang', 'Red Aglaonema', 75000, 'Pot 18cm'],
  [36, 2, 'Semak', 'Aglaonema chiang mai', 'Sri Rejeki Chiang Mai', 'Aglaonema Chiang Mai', 85000, 'Pot 18cm'],
  [36, 3, 'Semak', 'Aglaonema city porn', 'Sri Rejeki Batang Putih', "Aglaonema 'White Stem'", 95000, 'Pot 18cm'],
  [36, 4, 'Semak', 'Aglaonema donna carmen', 'Sri Rejeki Donna Carmen Daun Kecil', "Aglaonema 'Donna Carmen'", 80000, 'Pot 18cm'],
  [36, 5, 'Semak', 'Aglaonema dud anjamani', 'Aglaonema Dud Anjamani', 'Aglaonema Dud Anjamani', 125000, 'Pot 18cm'],

  [37, 1, 'Semak', 'Aglaonema heng heng', 'Sri Rejeki Heng Heng', 'Aglaonema Heng Heng', 95000, 'Pot 18cm'],
  [37, 2, 'Semak', 'Aglaonema jubilee', 'Sri Rejeki Garis Silver', "Aglaonema 'Jubilee'", 90000, 'Pot 18cm'],
  [37, 3, 'Semak', 'Aglaonema king of siam', 'Sri Rejeki King Of Siam', "Aglaonema 'King of Siam'", 110000, 'Pot 18cm'],
  [37, 4, 'Semak', 'Aglaonema kochin', 'Sri Rejeki Kochin', 'Aglaonema Kochin', 115000, 'Pot 18cm'],
  [37, 5, 'Semak', 'Aglaonema lady valentine', 'Sri Rejeki Lady Valentine', 'Aglaonema Lady Valentine', 120000, 'Pot 18cm'],

  [38, 1, 'Semak', 'Aglaonema pink beauty', 'Sri Rejeki Pink Beauty', 'Aglaonema Pink Beauty', 115000, 'Pot 18cm'],
  [38, 2, 'Semak', 'Aglaonema pink pickok', 'Sri Rejeki Peacock', 'Aglaonema Pink Peacock', 110000, 'Pot 18cm'],
  [38, 3, 'Semak', 'Aglaonema pride of sumatra', 'Sri Rejeki Pride Of Sumatra', "Aglaonema 'Pride of Sumatra'", 165000, 'Pot 18cm'],
  [38, 4, 'Semak', 'Aglaonema rotundum', 'Sri Rejeki Rotundum', 'Aglaonema Rotundum', 130000, 'Pot 18cm'],
  [38, 5, 'Semak', 'Aglaonema siam aurora', 'Sri Rejeki Siam Aurora', "Aglaonema 'Siam Aurora'", 85000, 'Pot 18cm'],

  [39, 1, 'Semak', 'Aglaonema siamense', 'Sri Rejeki Siamense', "Aglaonema 'Siamense'", 85000, 'Pot 18cm'],
  [39, 2, 'Semak', 'Aglaonema snow white', 'Sri Rejeki Snow White', 'Aglaonema Snow White', 95000, 'Pot 18cm'],
  [39, 3, 'Semak', 'Agrostis stolonifera', 'Rumput Peking', 'Creeping Bentgrass', 40000, 'Hamparan m²'],
  [39, 4, 'Semak', 'Allamanda sp', 'Allamanda', 'Golden-trumpet', 55000, 'Polybag 22cm'],
  [39, 5, 'Semak', 'Alocasia macrorrhiza', 'Sente Hijau', 'Greater Alocasia', 85000, 'Polybag 25cm'],

  [40, 1, 'Semak', "Alocasia macrorrhiza 'black stem'", 'Sente Hitam', "Elephant's Ear", 110000, 'Pot 25cm'],
  [40, 2, 'Semak', 'Alpinia sp', 'Honje', 'Torch Ginger', 75000, 'Polybag 25cm'],
  [40, 3, 'Semak', 'Alpinia zerumbet', 'Honje Hijau Kuning', 'Variegated Shell Ginger', 80000, 'Polybag 25cm'],
  [40, 4, 'Semak', 'Amaryllis sp', 'Amarilis', 'Stripe-leaf Amaryllis', 65000, 'Pot 18cm'],
  [40, 5, 'Semak', 'Arachis pintoi', 'Kacang-Kacangan', 'Yellow Peanut Plant', 25000, 'Polybag 15cm'],

  [41, 1, 'Semak', 'Baliani sp', 'Begonia', 'Begonia', 55000, 'Pot 15cm'],
  [41, 2, 'Semak', 'Baphia nitida', 'Baphia', 'Camwood', 45000, 'Polybag 20cm'],
  [41, 3, 'Semak', 'Bauhinia kockiana', 'Kupu-Kupu Merambat', "Kock's Bauhinia", 75000, 'Polybag 22cm'],
  [41, 4, 'Semak', 'Bougainvillea mix color', 'Bunga Kertas Mix Color', 'Bougainvillea Mix Color', 95000, 'Pot 25cm'],
  [41, 5, 'Semak', 'Buddleja davidii', 'Butterfly Bush', 'Butterfly Bush', 85000, 'Polybag 22cm'],

  [42, 1, 'Semak', 'Calathea insignis', 'Calathea Bulu Ayam', 'Rattlesnake Plant', 75000, 'Pot 18cm'],
  [42, 2, 'Semak', 'Calathea kupu-kupu', 'Marantha Kupu-Kupu', "Rabbit's Foot", 65000, 'Pot 18cm'],
  [42, 3, 'Semak', 'Calathea loeseneri', 'Calathea Loeseneri', 'Brazilian Calathea', 70000, 'Pot 18cm'],
  [42, 4, 'Semak', 'Calathea lutea', 'Pisang Pisangan', 'Cigar Calathea', 85000, 'Polybag 25cm'],
  [42, 5, 'Semak', 'Callisia repens', 'Callisia Repens', 'Turtle Vine', 35000, 'Pot 15cm'],

  [43, 1, 'Semak', "Canna generalis 'striatus'", 'Bunga Tasbih', 'Canna "Bengal Tiger"', 55000, 'Polybag 20cm'],
  [43, 2, 'Semak', "Canna 'president'", "Bunga Tasbih 'President'", "Canna 'President'", 55000, 'Polybag 20cm'],
  [43, 3, 'Semak', 'Carex morrowii', 'Kucai Mini', 'Lilirop', 20000, 'Polybag 15cm'],
  [43, 4, 'Semak', 'Chlorophytum hybrid', 'Marantha', 'Spider Plant', 35000, 'Pot 15cm'],
  [43, 5, 'Semak', 'Clerodendrum thomsoniae white', 'Nona Makan Sirih Putih', 'Bleeding Heart Vine', 60000, 'Polybag 20cm'],

  [44, 1, 'Semak', 'Codiaeum sp', 'Puring', 'Croton', 55000, 'Polybag 20cm'],
  [44, 2, 'Semak', 'Cordyline fruticosa rubra', 'Hanjuang Merah', 'Ti Plant', 60000, 'Polybag 22cm'],
  [44, 3, 'Semak', 'Cordyline tricolor', 'Hanjuang Tiga Warna', 'Tricolor Dracaena', 65000, 'Pot 20cm'],
  [44, 4, 'Semak', 'Costus sp', 'Pacing', 'Crape Ginger', 55000, 'Polybag 20cm'],
  [44, 5, 'Semak', 'Crinum menehune', 'Crinum Red', 'Red Bog Lily', 85000, 'Pot 20cm'],

  [45, 1, 'Semak', 'Crinum sp', 'Bakung Laut', 'Seashore Lily', 65000, 'Polybag 22cm'],
  [45, 2, 'Semak', 'Crossandra infundibuliformis', 'Crossandra Orange', 'Firecracker Flower', 45000, 'Polybag 18cm'],
  [45, 3, 'Semak', 'Cryptanthus sp', 'Cryptanthus', 'Earth Star', 45000, 'Pot 12cm'],
  [45, 4, 'Semak', 'Ctenanthe tricolor', 'Ctenante Tiga Warna', 'Never Never Plant', 70000, 'Pot 18cm'],
  [45, 5, 'Semak', 'Cuphea sp', 'Cuphea', 'False Heather', 30000, 'Polybag 15cm'],

  [46, 1, 'Semak', 'Curcuma longa', 'Kunyit', 'Turmeric', 35000, 'Polybag 18cm'],
  [46, 2, 'Semak', 'Cymbopogon citratus', 'Serai', 'Lemongrass', 30000, 'Polybag 18cm'],
  [46, 3, 'Semak', 'Dianella tasmanica', 'Lili Brazil', 'Tasman Flax-lily', 55000, 'Polybag 20cm'],
  [46, 4, 'Semak', 'Dieffenbachia sp', 'Balanceng', 'Dumb Cane', 65000, 'Pot 18cm'],
  [46, 5, 'Semak', 'Dietes bicolor', 'Morea, Iris Daun Keras Bunga Kuning', 'Yellow Wild Iris', 55000, 'Polybag 20cm'],

  [47, 1, 'Semak', 'Dissotis rotundifolia', 'Dissotis Rotundifolia', 'Spanish Shawl', 35000, 'Polybag 15cm'],
  [47, 2, 'Semak', 'Dracaena reflexa', 'Suji Belut', 'Leaf Pleomele', 85000, 'Pot 20cm'],
  [47, 3, 'Semak', 'Dracaena tricolor', 'Dracaena Tricolor', 'Rainbow Plant', 80000, 'Polybag 20cm'],
  [47, 4, 'Semak', 'Duranta repens', 'Terang Bulan', 'Golden Dew-Drop', 40000, 'Polybag 18cm'],
  [47, 5, 'Semak', "Epipremnum aureum 'neon'", 'Sirih Gading', 'Golden Pothos', 45000, 'Pot 15cm'],

  [48, 1, 'Semak', 'Equisetum hyemale', 'Bambu Air', 'Rough Horsetail', 50000, 'Polybag 20cm'],
  [48, 2, 'Semak', 'Ervatamia', 'Ervatamia', 'Pinwheel Flower', 55000, 'Polybag 20cm'],
  [48, 3, 'Semak', 'Excoecaria cochinchinensis', 'Sambang Darah', 'Chinese Croton', 45000, 'Polybag 18cm'],
  [48, 4, 'Semak', 'Excoecaria cochinchinensis variegata', 'Sambang Darah Variegata', 'Variegated Chinese Croton', 50000, 'Polybag 18cm'],
  [48, 5, 'Semak', 'Galphimia glauca', 'Hujan Mas', 'Shower of Gold', 55000, 'Polybag 20cm'],

  [49, 1, 'Semak', 'Gardenia jasminoides', 'Kaca Piring', 'Cape Jasmine', 65000, 'Polybag 20cm'],
  [49, 2, 'Semak', 'Hamelia patens', 'Pusaka', 'Fire Bush', 55000, 'Polybag 20cm'],
  [49, 3, 'Semak', 'Heliconia caribaea', 'Pisang Hias', 'Heliconia Caribaea', 85000, 'Polybag 25cm'],
  [49, 4, 'Semak', "Heliconia psittacorum 'Lady Di'", 'Lady Di', 'Lady Di Heliconia', 75000, 'Polybag 25cm'],
  [49, 5, 'Semak', 'Heliconia rostrata', 'Lobster Claw', 'Lobster Claw', 90000, 'Polybag 25cm'],

  [50, 1, 'Semak', 'Hemigraphis alternata', 'Hemigraphis Alternata', 'Red Ivy', 35000, 'Pot 15cm'],
  [50, 2, 'Semak', 'Homalomena sp', 'Homalomena', 'Silver Shield', 75000, 'Pot 18cm'],
  [50, 3, 'Semak', 'Hoya carnosa', 'Hoya Carnosa', 'Wax Plant', 95000, 'Pot Gantung 18cm'],
  [50, 4, 'Semak', 'Hymenocallis sp', 'Bunga Bakung', 'Spider Lily', 45000, 'Polybag 18cm'],
  [50, 5, 'Semak', 'Ilex crenata', 'Ilex', 'Japanese Holly', 90000, 'Polybag 22cm'],

  [51, 1, 'Semak', 'Ipomoea batatas var. margarita', 'Ubi Hias', 'Margarita Sweet Potato Vine', 30000, 'Polybag 15cm'],
  [51, 2, 'Semak', 'Ipomoea pes-caprae', 'Katang-Katang', 'Beach Morning Glory', 30000, 'Polybag 15cm'],
  [51, 3, 'Semak', 'Ixora coccinea', 'Soka', 'Flame Of The Wood', 45000, 'Polybag 18cm'],
  [51, 4, 'Semak', 'Jasminum sambac', 'Melati', 'Jasmine', 50000, 'Polybag 18cm'],
  [51, 5, 'Semak', 'Lantana camara', 'Lantana Bunga Kuning-Ungu', 'Lantana', 35000, 'Polybag 18cm'],

  [52, 1, 'Semak', 'Ligustrum sp', 'Ligustrum', 'Chinese Privet', 65000, 'Polybag 20cm'],
  [52, 2, 'Semak', 'Lonicera japonica', 'Lonicera Bunga Cream (Wangi)', 'Japanese Honeysuckle', 65000, 'Polybag 20cm'],
  [52, 3, 'Semak', 'Loropetalum chinensis', 'Loropetalum Chinensis', 'Chinese Fringe Flower', 75000, 'Polybag 20cm'],
  [52, 4, 'Semak', 'Lycoris radiata', 'Lycoris', 'Red Spider Lily', 80000, 'Pot 18cm'],
  [52, 5, 'Semak', 'Liriope var', 'Liriope Var', 'Lilyturf', 40000, 'Polybag 15cm'],

  [53, 1, 'Semak', 'Mandevilla sp', 'Mandevilla Pink', 'Pink Mandevilla', 85000, 'Pot 20cm'],
  [53, 2, 'Semak', 'Mandevilla sp', 'Mandevilla Red', 'Red Mandevilla', 85000, 'Pot 20cm'],
  [53, 3, 'Semak', 'Mandevilla sp', 'Mandevilla White', 'White Mandevilla', 85000, 'Pot 20cm'],
  [53, 4, 'Semak', 'Mandevilla sp', 'Mandevilla Yellow', 'Yellow Mandevilla', 85000, 'Pot 20cm'],
  [53, 5, 'Semak', 'Melastoma sp', 'Harendong', 'Common Sendudok', 50000, 'Polybag 20cm'],

  [54, 1, 'Semak', 'Michelia figo', 'Bunga Wangi', 'Portwine Magnolia', 95000, 'Pot 22cm'],
  [54, 2, 'Semak', 'Monstera deliciosa', 'Monstera', 'Swiss-cheese Plant', 135000, 'Pot 22cm'],
  [54, 3, 'Semak', 'Murraya paniculata', 'Kemuning', 'Orange Jasmine', 70000, 'Polybag 20cm'],
  [54, 4, 'Semak', 'Neomarica gracilis', 'Iris Kuning', "Apostle's Iris", 45000, 'Polybag 18cm'],
  [54, 5, 'Semak', 'Nephrolepis exaltata', 'Pakis Kelabang', 'Boston Fern', 55000, 'Pot 18cm'],

  [55, 1, 'Semak', 'Nerium oleander', 'Bunga Nerium', 'Oleander', 75000, 'Pot 22cm'],
  [55, 2, 'Semak', 'Ophiopogon japonicus', 'Alang Alang Hijau', 'Mondo Grass', 25000, 'Polybag 15cm'],
  [55, 3, 'Semak', 'Osmoxylon lineare', 'Aralia', 'Green Aralia', 60000, 'Polybag 20cm'],
  [55, 4, 'Semak', 'Pachystachys lutea', 'Lollipop', 'Golden Shrimp Plant', 50000, 'Pot 18cm'],
  [55, 5, 'Semak', 'Pandanus amaryllifolius', 'Pandan Wangi', 'Fragrant Pandan', 35000, 'Polybag 18cm'],

  [56, 1, 'Semak', 'Pandanus sp', 'Pandan Kuning', 'Pygmy Screwpine', 45000, 'Polybag 18cm'],
  [56, 2, 'Semak', 'Passiflora vitifolia', 'Passiflora Bunga Merah', 'Red Passion Flower', 70000, 'Polybag 20cm'],
  [56, 3, 'Semak', 'Pennisetum rubrum', 'Fountain Grass Merah', 'Red Fountain Grass', 45000, 'Polybag 18cm'],
  [56, 4, 'Semak', 'Pennisetum setaceum', 'Fountain Grass Putih', 'Fountain Grass', 45000, 'Polybag 18cm'],
  [56, 5, 'Semak', 'Peperomia sp', 'Peperomia', 'Watermelon Begonia', 55000, 'Pot 15cm'],

  [57, 1, 'Semak', 'Philodendron burlemarx', 'Philo Burlemarx', 'Philodendron Burlemarx', 60000, 'Polybag 18cm'],
  [57, 2, 'Semak', 'Philodendron selloum', 'Philo Selloum', 'Split-Leaf Philodendron', 95000, 'Pot 22cm'],
  [57, 3, 'Semak', 'Philodendron xanadu', 'Philo Xanadu', 'Philodendron Xanadu', 110000, 'Pot 22cm'],
  [57, 4, 'Semak', 'Phyllanthus myrtifolius', 'Cendrawasih', 'Mousetail Plant', 45000, 'Polybag 18cm'],
  [57, 5, 'Semak', 'Piper sp', 'Sirih', 'Betel', 35000, 'Polybag 15cm'],

  [58, 1, 'Semak', 'Podranea ricasoliana', 'Happiness', 'Pink Trumpet Vine', 75000, 'Polybag 20cm'],
  [58, 2, 'Semak', 'Polyscias scutellaria', 'Mangkokan', 'Balfour Aralia', 65000, 'Pot 20cm'],
  [58, 3, 'Semak', 'Portulaca grandiflora', 'Bunga Pukul Sembilan', 'Japanese Rose', 25000, 'Polybag 15cm'],
  [58, 4, 'Semak', 'Portulaca sp', 'Krokot Merah', 'Purslane', 25000, 'Polybag 15cm'],
  [58, 5, 'Semak', 'Pseuderanthemum atropurpureum', 'Melati Jepang Hijau', 'Purple False Eranthemum', 45000, 'Polybag 18cm'],

  [59, 1, 'Semak', 'Pseuderanthemum jessica', 'Aerva', 'Jessica Red', 45000, 'Polybag 18cm'],
  [59, 2, 'Semak', 'Pseudocalymma alliaceum', 'Garlic Pine', 'Garlic Vine', 65000, 'Polybag 20cm'],
  [59, 3, 'Semak', 'Quisqualis indica', 'Rangoon Creeper (Wangi)', 'Rangoon Creeper', 70000, 'Polybag 20cm'],
  [59, 4, 'Semak', 'Rhoeo discolor', 'Adam Hawa', 'Oyster Plant', 30000, 'Polybag 15cm'],
  [59, 5, 'Semak', 'Ruellia tuberosa', 'Bunga Kencana', 'Meadow Weed', 35000, 'Polybag 15cm'],

  [60, 1, 'Semak', 'Russelia equisetiformis', 'Air Mancur', 'Fountain Plant', 45000, 'Polybag 18cm'],
  [60, 2, 'Semak', 'Sansevieria trifasciata', 'Lidah Mertua', "Mother-in-law's Tongue", 75000, 'Pot 20cm'],
  [60, 3, 'Semak', 'Schefflera sp', 'Walisongo', 'Umbrella Tree', 70000, 'Polybag 20cm'],
  [60, 4, 'Semak', 'Scindapsus pothos', 'Dolar Rambat', 'Silk Pothos', 55000, 'Pot 15cm'],
  [60, 5, 'Semak', 'Scindapsus sp', 'Sirih Belanda Silver', 'Satin Pothos', 65000, 'Pot 15cm'],

  [61, 1, 'Semak', 'Serissa foetida', 'Seribu Bintang', 'Snowrose', 65000, 'Pot 18cm'],
  [61, 2, 'Semak', 'Solanum macrophyllum', 'Terong Hias', 'Nipple Fruit', 60000, 'Polybag 20cm'],
  [61, 3, 'Semak', 'Spathiphyllum sp', 'Spatupilum', 'Peace Lily', 75000, 'Pot 18cm'],
  [61, 4, 'Semak', 'Strophanthus preussii', 'Melati Jenggot', 'Corkscrew Flower', 85000, 'Polybag 20cm'],
  [61, 5, 'Semak', 'Strophanthus gratus', 'Strophanthus Gratus (Wangi)', 'Climbing Oleander', 80000, 'Polybag 20cm'],

  [62, 1, 'Semak', 'Syngonium sp', 'Syngonium', 'Silver Goosefoot Plant', 45000, 'Pot 15cm'],
  [62, 2, 'Semak', 'Tabernaemontana corymbosa', 'Tabernaemontana Corymbosa', 'Great Rosebay', 60000, 'Polybag 20cm'],
  [62, 3, 'Semak', 'Thunbergia grandiflora', 'Bunga Madia', 'Clock Vine', 65000, 'Polybag 20cm'],
  [62, 4, 'Semak', 'Tradescantia pendula', 'Tradescantia Pendula', 'Wandering Jew', 35000, 'Pot 15cm'],
  [62, 5, 'Semak', 'Tristellateia australasiae', 'Tristellateia Bunga Kuning', "Maiden's Jealousy", 65000, 'Polybag 20cm'],

  [63, 1, 'Semak', 'Tulbaghia violacea', 'Bawang-Bawangan Bunga Ungu', 'Society Garlic', 40000, 'Polybag 15cm'],
  [63, 2, 'Semak', 'Vernonia elliptica', 'Lee Kwan Yew', 'Curtain Creeper', 45000, 'Polybag 18cm'],
  [63, 3, 'Semak', 'Vinca rosea', 'Tapak Dara', 'Madagascar Periwinkle', 30000, 'Polybag 15cm'],
  [63, 4, 'Semak', 'Wedelia trilobata', 'Widelia', 'Yellow Creeping Daisy', 25000, 'Polybag 15cm'],
  [63, 5, 'Semak', 'Zamioculcas zamiifolia', 'Zamioculcas Zamiifolia', 'ZZ Plant', 110000, 'Pot 20cm'],

  [64, 1, 'Semak', 'Zephyranthes pink', 'Bawang-Bawangan Bunga Pink', 'Rosy Rain Lily', 35000, 'Polybag 15cm'],
  [64, 2, 'Semak', 'Zephyranthes yellow', 'Bawang-Bawangan Bunga Kuning', 'Yellow Rain Lily', 35000, 'Polybag 15cm'],
  [64, 3, 'Semak', 'Zingiber officinale', 'Jahe', 'Ginger', 35000, 'Polybag 18cm'],

  // KATALOG MATERIAL (Pages 66 - 71)
  [66, 1, 'Material', 'Sorghum Seed', 'Benih Sorgum', 'Sorghum Seed', 85000, 'Kemasan 1kg'],
  [66, 2, 'Material', 'Bermuda Grass Seed', 'Benih Rumput Bermuda', 'Bermuda Grass Seed', 195000, 'Kemasan 1kg'],
  [66, 3, 'Material', 'Gajah Mini Grass Seeds', 'Benih Rumput Gajah Mini', 'Gajah Mini Grass Seeds', 145000, 'Kemasan 1kg'],
  [66, 4, 'Material', 'Jepang Grass Seeds', 'Benih Rumput Jepang', 'Jepang Grass Seeds', 165000, 'Kemasan 1kg'],
  [66, 5, 'Material', 'Swiss Grass Seeds', 'Benih Rumput Swiss', 'Swiss Grass Seeds', 175000, 'Kemasan 1kg'],

  [67, 1, 'Material', 'Zoysia Grass Seed', 'Benih Rumput Zoysia', 'Zoysia Grass Seed', 185000, 'Kemasan 1kg'],
  [67, 2, 'Material', 'Ruzi Grass Seed', 'Benih Rumput Ruzi', 'Ruzi Grass Seed', 120000, 'Kemasan 1kg'],
  [67, 3, 'Material', 'Teki Grass Seeds', 'Benih Rumput Teki', 'Teki Grass Seeds', 95000, 'Kemasan 1kg'],
  [67, 4, 'Material', 'Peking Grass Seeds', 'Benih Rumput Peking', 'Peking Grass Seeds', 155000, 'Kemasan 1kg'],
  [67, 5, 'Material', 'Kucai Mini Seeds', 'Benih Kucai Mini', 'Kucai Mini Seeds', 135000, 'Tray / Paket'],

  [68, 1, 'Material', 'Plastic Pot', 'Pot Plastik', 'Plastic Pot', 45000, 'Unit 35cm'],
  [68, 2, 'Material', 'Wooden Pot', 'Pot Kayu', 'Wooden Pot', 185000, 'Unit 40cm'],
  [68, 3, 'Material', 'Concrete Pot', 'Pot Beton', 'Concrete Pot', 240000, 'Unit 45cm'],
  [68, 4, 'Material', 'Terracotta Pot', 'Pot Terakota', 'Terracotta Pot', 145000, 'Unit 35cm'],
  [68, 5, 'Material', 'Terrazzo Pot', 'Pot Teraso', 'Terrazzo Pot', 320000, 'Unit 45cm'],

  [69, 1, 'Material', 'Planter bag', 'Planter bag', 'Planter bag', 38000, 'Ukuran 50L'],
  [69, 2, 'Material', 'Polybag', 'Polybag', 'Polybag', 28000, 'Pak 1kg'],
  [69, 3, 'Material', 'Geotextile', 'Geotextile', 'Geotextile', 210000, 'Roll / Lembar'],
  [69, 4, 'Material', 'Drainase Cell', 'Drainase Cell', 'Drainase Cell', 65000, 'Lembar 50x50cm'],
  [69, 5, 'Material', 'Natural Stone', 'Batu Alam', 'Natural Stone', 165000, 'Paket m²'],

  [70, 1, 'Material', 'Bamboo', 'Bambu', 'Bamboo', 35000, 'Batang'],
  [70, 2, 'Material', 'Husk', 'Sekam', 'Husk', 25000, 'Karung'],
  [70, 3, 'Material', 'Burnt Husk', 'Sekam Bakar', 'Burnt Husk', 32000, 'Karung'],
  [70, 4, 'Material', 'Cocopeat', 'Cocopeat', 'Cocopeat', 42000, 'Karung'],
  [70, 5, 'Material', 'Manure', 'Pupuk Kandang', 'Manure', 35000, 'Karung'],

  [71, 1, 'Material', 'Compost', 'Kompos', 'Compost', 40000, 'Karung'],
  [71, 2, 'Material', 'Chicken Manure Fertilizer', 'Pupuk Kotoran Ayam', 'Chicken Manure Fertilizer', 32000, 'Karung'],
  [71, 3, 'Material', 'Goat Manure Fertilizer', 'Pupuk Kotoran Kambing', 'Goat Manure Fertilizer', 38000, 'Karung'],
  [71, 4, 'Material', 'Cow Manure Fertilizer', 'Pupuk Kotoran Sapi', 'Cow Manure Fertilizer', 36000, 'Karung'],
  [71, 5, 'Material', 'Dolomite Limestone', 'Kapur Dolomit', 'Dolomite Limestone', 45000, 'Karung 25kg'],
];

const groupCounters: Record<CatalogGroup, number> = {
  Pohon: 0,
  Semak: 0,
  Material: 0,
};

const GROUP_PREFIX: Record<CatalogGroup, string> = {
  Pohon: 'PHN',
  Semak: 'SMK',
  Material: 'MTR',
};

export const KANIGARA_CATALOG: CatalogItem[] = RAW_CATALOG.map(
  ([page, col, group, latinName, name, englishName, defaultNormalPrice, defaultUnit]) => {
    groupCounters[group] += 1;
    const seq = String(groupCounters[group]).padStart(3, '0');
    const pagePad = String(page).padStart(2, '0');
    return {
      id: `kng-p${pagePad}-c${col}`,
      sku: `KNG-${GROUP_PREFIX[group]}-${seq}`,
      name,
      latinName,
      englishName,
      group,
      defaultUnit,
      defaultNormalPrice,
      imageUrl: `/assets/catalog/p${pagePad}_c${col}.jpg`,
      pdfPage: page,
    };
  },
);

export const KANIGARA_COVER_URL = '/assets/catalog/kanigara_cover.jpg';
export const KANIGARA_PDF_URL = '/assets/catalog/katalog-kanigara-2024.pdf';

export function findCatalogItemById(id: string): CatalogItem | undefined {
  return KANIGARA_CATALOG.find((item) => item.id === id);
}
