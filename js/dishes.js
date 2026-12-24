// What Greek menus say, in English, German and French. The builder fills in translations from here and /piata/ lists them all (after a change run: node test/piata.mjs).
// Each line: Greek|English|German|French. Groups start with #. A dish the owner writes with small differences («Μουσακάς σπιτικός») still finds its line.
globalThis.DISHES = (() => {
const LIST = `#Κατηγορίες|Sections|Rubriken|Rubriques
Ορεκτικά|Starters|Vorspeisen|Entrées
Κατάλογος|Menu|Speisekarte|Carte
Κρύα μεζεδάκια|Cold meze|Kalte Meze|Mezzés froids
Ζεστά μεζεδάκια|Hot meze|Warme Meze|Mezzés chauds
Έξτρα|Extras|Extras|Suppléments
Κρύα ορεκτικά|Cold starters|Kalte Vorspeisen|Entrées froides
Ζεστά ορεκτικά|Hot starters|Warme Vorspeisen|Entrées chaudes
Μεζέδες|Meze, small plates|Meze, kleine Gerichte|Mezzés
Σαλάτες|Salads|Salate|Salades
Αλοιφές|Dips and spreads|Dips und Aufstriche|Tartinades
Σούπες|Soups|Suppen|Soupes
Μαγειρευτά|Slow-cooked dishes|Schmorgerichte|Plats mijotés
Κυρίως πιάτα|Main courses|Hauptgerichte|Plats principaux
Της ώρας|From the grill|Vom Grill|Grillades
Κρύα πιάτα|Cold dishes|Kalte Gerichte|Plats froids
Ζεστά πιάτα|Hot dishes|Warme Gerichte|Plats chauds
Αλκοολούχα|Alcoholic drinks|Alkoholische Getränke|Boissons alcoolisées
Ψητά|Grilled dishes|Vom Grill|Grillades
Κρεατικά|Meat|Fleisch|Viandes
Θαλασσινά|Seafood|Meeresfrüchte|Fruits de mer
Ψάρια|Fish|Fisch|Poissons
Ζυμαρικά|Pasta|Nudelgerichte|Pâtes
Λαδερά|Vegetables cooked in olive oil|Gemüse in Olivenöl geschmort|Légumes mijotés à l’huile d’olive
Πίτες|Pies|Teigpasteten|Feuilletés
Πιάτο ημέρας|Dish of the day|Tagesgericht|Plat du jour
Πιάτα ημέρας|Dishes of the day|Tagesgerichte|Plats du jour
Παιδικό μενού|Children’s menu|Kinderkarte|Menu enfant
Επιδόρπια|Desserts|Nachspeisen|Desserts
Γλυκά|Sweets|Süßes|Douceurs
Πρωινό|Breakfast|Frühstück|Petit-déjeuner
Καφέδες|Coffee|Kaffee|Cafés
Ροφήματα|Hot drinks|Heiße Getränke|Boissons chaudes
Αναψυκτικά|Soft drinks|Alkoholfreie Getränke|Boissons sans alcool
Χυμοί|Juices|Säfte|Jus
Κρασιά|Wines|Weine|Vins
Μπίρες|Beers|Biere|Bières
Ποτά|Drinks|Getränke|Boissons
Κοκτέιλ|Cocktails|Cocktails|Cocktails
Αποστάγματα|Spirits|Spirituosen|Spiritueux
Λευκά κρασιά|White wines|Weißweine|Vins blancs
Κόκκινα κρασιά|Red wines|Rotweine|Vins rouges
Ερυθρά κρασιά|Red wines|Rotweine|Vins rouges
Λευκά|White wines|Weißweine|Vins blancs
Ερυθρά|Red wines|Rotweine|Vins rouges
Κρασιά σε ποτήρι|Wines by the glass|Offene Weine im Glas|Vins au verre
Κρασιά σε φιάλη|Wines by the bottle|Flaschenweine|Vins en bouteille
Ροζέ κρασιά|Rosé wines|Roséweine|Vins rosés
Καφέδες και ροφήματα|Coffee and hot drinks|Kaffee und heiße Getränke|Cafés et boissons chaudes
Πίτσες|Pizzas|Pizzen|Pizzas
Τυλιχτά|Pita wraps|Gefüllte Pitas|Pitas garnies
Μερίδες|Platters|Tellergerichte|Assiettes
Συνοδευτικά|Side dishes|Beilagen|Accompagnements
Σνακ|Snacks|Snacks|En-cas
Κρέπες|Crêpes|Crêpes|Crêpes
Σάντουιτς|Sandwiches|Sandwiches|Sandwichs
Τοστ|Toasted sandwiches|Toasts|Croques
Μπέργκερ|Burgers|Burger|Burgers
Φρέσκα ψάρια|Fresh fish|Frischer Fisch|Poisson frais
Βάφλες|Waffles|Waffeln|Gaufres
Κρύα ροφήματα|Cold drinks|Kalte Getränke|Boissons fraîches
Ζεστά ροφήματα|Hot drinks|Heiße Getränke|Boissons chaudes
Σφολιάτες|Filled pastries|Blätterteiggebäck|Feuilletés
Αρτοποιήματα|Bread and bakery|Brot und Backwaren|Boulangerie
Ψωμιά|Breads|Brote|Pains
Βουτήματα|Biscuits and rusks|Gebäck und Zwieback|Biscuits et biscottes
Σιροπιαστά|Syrup-soaked sweets|Sirupgebäck|Pâtisseries au sirop
Τούρτες|Cakes|Torten|Gâteaux
Smoothies|Smoothies|Smoothies|Smoothies
Στα κάρβουνα|Charcoal-grilled|Vom Holzkohlegrill|Grillades au charbon de bois
Σουβλάκια|Souvlaki|Souvlaki|Souvlakis
Τυριά|Cheeses|Käse|Fromages
Αυγά|Eggs|Eier|Œufs
Νηστίσιμα|Lenten dishes (no meat, eggs or dairy)|Fastengerichte (ohne Fleisch, Eier und Milch)|Plats de carême (sans viande, œufs ni laitages)
Μακαρονάδες|Pasta dishes|Nudelgerichte|Plats de pâtes
Ψητά στα κάρβουνα|From the charcoal grill|Vom Holzkohlegrill|Grillades au charbon de bois
Τσίπουρα ούζα|Tsipouro and ouzo|Tsipouro und Ouzo|Tsipouro et ouzo
Νερά|Water|Wasser|Eaux
Σάλτσες|Sauces|Soßen|Sauces
Όσπρια|Pulses|Hülsenfrüchte|Légumineuses
Αφρώδη|Sparkling wines|Schaumweine|Vins pétillants
Χορτοφαγικά|Vegetarian|Vegetarisch|Végétarien
Vegan|Vegan|Vegan|Vegan
Χωρίς γλουτένη|Gluten-free|Glutenfrei|Sans gluten
Προτάσεις του σεφ|Chef’s suggestions|Empfehlungen des Küchenchefs|Suggestions du chef
Μπραντς|Brunch|Brunch|Brunch
#Ορεκτικά και αλοιφές|Starters and dips|Vorspeisen und Dips|Entrées et tartinades
Τζατζίκι|Tzatziki (yoghurt, cucumber and garlic)|Tzatziki (Joghurt, Gurke und Knoblauch)|Tzatziki (yaourt, concombre et ail)
Ταραμοσαλάτα|Taramasalata (fish roe dip)|Taramosalata (Fischrogencreme)|Tarama (crème d’œufs de poisson)
Μελιτζανοσαλάτα|Aubergine dip|Auberginencreme|Caviar d’aubergine
Τυροκαυτερή|Spicy feta dip|Scharfe Fetacreme|Crème de feta pimentée
Σκορδαλιά|Garlic dip|Knoblauchcreme|Purée à l’ail
Χούμους|Hummus|Hummus|Houmous
Φαλάφελ|Falafel|Falafel|Falafels
Σως γιαουρτιού|Yoghurt sauce|Joghurtsauce|Sauce au yaourt
Μουστάρδα|Mustard|Senf|Moutarde
Μαγιονέζα|Mayonnaise|Mayonnaise|Mayonnaise
Κέτσαπ|Ketchup|Ketchup|Ketchup
Σως|Sauce|Soße|Sauce
Έξτρα σως|Extra sauce|Extra Sauce|Sauce supplémentaire
Έξτρα τυρί|Extra cheese|Extra Käse|Supplément fromage
Πιτάκια|Small pitas|Kleine Pitas|Petites pitas
Φάβα|Fava (yellow split pea purée)|Fava (Püree aus gelben Schälerbsen)|Fava (purée de pois cassés jaunes)
Φάβα Σαντορίνης|Santorini fava (yellow split pea purée)|Fava aus Santorin (Püree aus gelben Platterbsen)|Fava de Santorin (purée de pois cassés jaunes)
Ντολμαδάκια|Stuffed vine leaves|Gefüllte Weinblätter|Feuilles de vigne farcies
Ντολμαδάκια γιαλαντζί|Vine leaves stuffed with rice and herbs|Weinblätter mit Reis und Kräutern|Feuilles de vigne farcies au riz et aux herbes
Ντολμάδες|Stuffed vine leaves|Gefüllte Weinblätter|Feuilles de vigne farcies
Σαγανάκι|Saganaki (fried cheese)|Saganaki (gebratener Käse)|Saganaki (fromage poêlé)
Φέτα|Feta cheese|Feta|Feta
Φέτα ψητή|Baked feta|Gebackener Feta|Feta au four
Φέτα με μέλι και σουσάμι|Feta with honey and sesame|Feta mit Honig und Sesam|Feta au miel et au sésame
Χαλούμι ψητό|Grilled halloumi|Gegrillter Halloumi|Halloumi grillé
Φέτα σαγανάκι|Fried feta in a crisp crust|Gebratener Feta in knuspriger Hülle|Feta panée et frite
Τυροπιτάκια|Small cheese pies|Kleine Käsetaschen|Petits feuilletés au fromage
Κολοκυθοανθοί γεμιστοί|Stuffed courgette flowers|Gefüllte Zucchiniblüten|Fleurs de courgette farcies
Κολοκυθοκεφτέδες|Courgette fritters|Zucchinipuffer|Beignets de courgette
Ντοματοκεφτέδες|Tomato fritters|Tomatenpuffer|Beignets de tomate
Ρεβιθοκεφτέδες|Chickpea fritters|Kichererbsenpuffer|Beignets de pois chiches
Τυροκροκέτες|Cheese croquettes|Käsekroketten|Croquettes de fromage
Κολοκυθάκια τηγανητά|Fried courgettes|Frittierte Zucchini|Courgettes frites
Μελιτζάνες τηγανητές|Fried aubergines|Frittierte Auberginen|Aubergines frites
Πιπεριές Φλωρίνης|Roasted red peppers from Florina|Geröstete rote Paprika aus Florina|Poivrons rouges rôtis de Florina
Πιπεριές τηγανητές|Fried peppers|Gebratene Paprika|Poivrons frits
Τουρσί|Pickled vegetables|Eingelegtes Gemüse|Légumes au vinaigre
Μπουρεκάκια|Small filled filo pies|Kleine gefüllte Teigtaschen|Petits feuilletés farcis
Πιπεριές γεμιστές με τυρί|Peppers stuffed with cheese|Mit Käse gefüllte Paprika|Poivrons farcis au fromage
Μανιτάρια ψητά|Grilled mushrooms|Gegrillte Pilze|Champignons grillés
Πατάτες τηγανητές|Chips (French fries)|Pommes frites|Frites
Πατάτες φούρνου|Oven potatoes with lemon|Ofenkartoffeln mit Zitrone|Pommes de terre au four, au citron
Πατάτες με τυρί|Chips (French fries) with cheese|Pommes frites mit Käse|Frites au fromage
Πατάτες με φέτα|Chips (French fries) with feta|Pommes frites mit Feta|Frites à la feta
Ελιές|Olives|Oliven|Olives
Ψωμί|Bread|Brot|Pain
Ψωμί χωριάτικο|Country bread|Bauernbrot|Pain de campagne
Ψωμί ολικής|Wholemeal bread|Vollkornbrot|Pain complet
Προζυμένιο ψωμί|Sourdough bread|Sauerteigbrot|Pain au levain
Τυρί|Cheese|Käse|Fromage
Κεφαλοτύρι|Kefalotyri (hard cheese)|Kefalotyri (Hartkäse)|Kefalotyri (fromage à pâte dure)
Γραβιέρα|Graviera (mild hard cheese)|Graviera (milder Hartkäse)|Graviera (fromage à pâte dure, doux)
Πίτα|Pita bread|Pitabrot|Pain pita
Κουβέρ|Cover charge with bread|Gedeck mit Brot|Couvert avec pain
Σκορδόψωμο|Garlic bread|Knoblauchbrot|Pain à l’ail
Γίγαντες|Giant beans in tomato sauce|Riesenbohnen in Tomatensauce|Haricots géants à la tomate
Απάκι|Apaki (smoked pork from Crete)|Apaki (geräuchertes Schweinefleisch aus Kreta)|Apaki (porc fumé de Crète)
Σύγκλινο|Syglino (smoked pork from Mani)|Syglino (geräuchertes Schweinefleisch aus der Mani)|Syglino (porc fumé du Magne)
Χαλούμι|Halloumi|Halloumi|Halloumi
Μυζήθρα|Mizithra (soft whey cheese)|Mizithra (Molkenkäse)|Mizithra (fromage de lactosérum)
Ξινομυζήθρα|Xinomizithra (tangy soft cheese)|Xinomizithra (säuerlicher Weichkäse)|Xinomizithra (fromage frais acidulé)
Κοπανιστή|Kopanisti (spicy soft cheese)|Kopanisti (pikanter Weichkäse)|Kopanisti (fromage à tartiner piquant)
Μανούρι ψητό|Grilled manouri cheese|Gegrillter Manouri-Käse|Manouri grillé
Ταλαγάνι|Talagani (cheese for grilling)|Talagani (Grillkäse)|Talagani (fromage à griller)
Μαστέλο|Mastelo (cheese from Chios)|Mastelo (Käse aus Chios)|Mastelo (fromage de Chios)
Φέτα με λάδι και ρίγανη|Feta with olive oil and oregano|Feta mit Olivenöl und Oregano|Feta à l’huile d’olive et à l’origan
Στάκα|Staka (warm creamy butter from Crete)|Staka (warme Rahmbutter aus Kreta)|Staka (crème chaude au beurre, de Crète)
Λουκάνικο χωριάτικο|Country-style sausage|Bauernwurst|Saucisse paysanne
Λουκάνικο|Grilled sausage|Gegrillte Wurst|Saucisse grillée
Μικτό πιάτο|Mixed platter|Gemischte Platte|Assiette mixte
Μελιτζανοσαλάτα Αγιορείτικη|Aubergine dip with red peppers|Auberginencreme mit roter Paprika|Caviar d’aubergine aux poivrons rouges
Ποικιλία|Mixed platter|Gemischte Platte|Assortiment
Ποικιλία τυριών|Cheese platter|Käseplatte|Plateau de fromages
Ποικιλία αλλαντικών|Cold cuts platter|Wurst- und Schinkenplatte|Assortiment de charcuterie
Ξηροί καρποί|Mixed nuts|Nüsse|Fruits à coque
Πατατάκια|Crisps|Kartoffelchips|Chips
Μπουγιουρντί|Bougiourdi (spicy baked feta with tomato and chilli)|Bougiourdi (überbackener Feta mit Tomate und scharfer Paprika)|Bougiourdi (feta au four, tomate et piment)
#Σαλάτες και σούπες|Salads and soups|Salate und Suppen|Salades et soupes
Χωριάτικη|Greek salad (tomato, cucumber, onion, olives, feta)|Griechischer Bauernsalat (Tomate, Gurke, Zwiebel, Oliven, Feta)|Salade grecque (tomate, concombre, oignon, olives, feta)
Ντάκος|Dakos (barley rusk with tomato and soft cheese)|Dakos (Gerstenzwieback mit Tomate und Weichkäse)|Dakos (biscotte d’orge, tomate et fromage frais)
Σαλάτα εποχής|Seasonal salad|Salat der Saison|Salade de saison
Σαλάτα|Salad|Salat|Salade
Σούπα|Soup|Suppe|Soupe
Σούπα ημέρας|Soup of the day|Tagessuppe|Soupe du jour
Πράσινη σαλάτα|Green salad|Grüner Salat|Salade verte
Σαλάτα ρόκα|Rocket salad|Rucolasalat|Salade de roquette
Μαρούλι|Lettuce with spring onion and dill|Römersalat mit Frühlingszwiebeln und Dill|Laitue romaine, oignon frais et aneth
Πολίτικη|Politiki (cabbage, carrot and pepper salad)|Politiki (Salat aus Kohl, Karotten und Paprika)|Politiki (salade de chou, carotte et poivron)
Ρώσικη|Russian salad (potato, vegetables, mayonnaise)|Russischer Salat (Kartoffeln, Gemüse, Mayonnaise)|Salade russe (pommes de terre, légumes, mayonnaise)
Ρόκα παρμεζάνα|Rocket and parmesan|Rucola mit Parmesan|Roquette et parmesan
Λάχανο καρότο|Cabbage and carrot salad|Kraut-Karotten-Salat|Salade de chou et carotte
Ντομάτα αγγούρι|Tomato and cucumber salad|Tomaten-Gurken-Salat|Salade tomate et concombre
Ντοματοσαλάτα|Tomato salad|Tomatensalat|Salade de tomates
Βραστά λαχανικά|Boiled vegetables|Gekochtes Gemüse|Légumes bouillis
Σαλάτα κηπουρού|Garden salad|Gartensalat|Salade du jardin
Κρητική σαλάτα|Cretan salad|Kretischer Salat|Salade crétoise
Σαλάτα του σεφ|Chef’s salad|Chefsalat|Salade du chef
Σαλάτα με τόνο|Tuna salad|Thunfischsalat|Salade au thon
Σαλάτα με κοτόπουλο|Chicken salad|Salat mit Hähnchen|Salade au poulet
Παντζάρια|Beetroot salad|Rote-Bete-Salat|Salade de betterave
Βλίτα|Vlita (boiled amaranth greens)|Vlita (gekochte Amarantblätter)|Vlita (feuilles d’amarante bouillies)
Σταμναγκάθι|Stamnagathi (wild chicory)|Stamnagathi (wilde Zichorie)|Stamnagathi (chicorée sauvage)
Αμπελοφάσουλα|Ampelofasoula (boiled young bean pods)|Ampelofasoula (gekochte junge Bohnenschoten)|Ampelofasoula (jeunes haricots en gousse bouillis)
Χόρτα|Boiled wild greens with lemon and olive oil|Gekochtes Wildgemüse mit Zitrone und Olivenöl|Herbes sauvages bouillies, citron et huile d’olive
Πατατοσαλάτα|Potato salad|Kartoffelsalat|Salade de pommes de terre
Μαυρομάτικα|Black-eyed bean salad|Salat aus Augenbohnen|Salade de haricots à œil noir
Σαλάτα του Καίσαρα|Caesar salad|Caesar-Salat|Salade César
Ρόκα|Rocket|Rucola|Roquette
Φασολάδα|Bean soup|Bohnensuppe|Soupe de haricots blancs
Φακές|Lentil soup|Linsensuppe|Soupe de lentilles
Ρεβίθια|Chickpea stew|Kichererbseneintopf|Ragoût de pois chiches
Ρεβιθάδα|Slow-baked chickpeas|Im Ofen geschmorte Kichererbsen|Pois chiches mijotés au four
Κοτόσουπα|Chicken soup with egg and lemon|Hühnersuppe mit Ei und Zitrone|Soupe de poulet œuf-citron
Ψαρόσουπα|Fish soup|Fischsuppe|Soupe de poisson
Κακαβιά|Kakavia (fisherman’s soup)|Kakavia (Fischersuppe)|Kakavia (soupe du pêcheur)
Πατσάς|Tripe soup|Kuttelsuppe|Soupe de tripes
Μαγειρίτσα|Magiritsa (Easter soup with lamb offal and herbs)|Magiritsa (Ostersuppe mit Lamminnereien und Kräutern)|Magiritsa (soupe pascale aux abats d’agneau et aux herbes)
#Μαγειρευτά και λαδερά|Slow-cooked dishes|Schmorgerichte|Plats mijotés
Μουσακάς|Moussaka (aubergine, minced meat and béchamel)|Moussaka (Aubergine, Hackfleisch und Béchamel)|Moussaka (aubergine, viande hachée et béchamel)
Παστίτσιο|Pastitsio (baked pasta with minced meat and béchamel)|Pastitsio (Nudelauflauf mit Hackfleisch und Béchamel)|Pastitsio (gratin de pâtes, viande hachée et béchamel)
Γεμιστά|Tomatoes and peppers stuffed with rice|Mit Reis gefüllte Tomaten und Paprika|Tomates et poivrons farcis au riz
Παπουτσάκια|Aubergines stuffed with minced meat|Mit Hackfleisch gefüllte Auberginen|Aubergines farcies à la viande hachée
Ιμάμ μπαϊλντί|Imam (aubergine stuffed with onion and tomato)|Imam (Aubergine mit Zwiebeln und Tomaten gefüllt)|Imam (aubergine farcie à l’oignon et à la tomate)
Μπριάμ|Briam (roasted vegetables)|Briam (Ofengemüse)|Briam (légumes rôtis au four)
Φασολάκια|Green beans in tomato sauce|Grüne Bohnen in Tomatensauce|Haricots verts à la tomate
Μπάμιες|Okra in tomato sauce|Okraschoten in Tomatensauce|Gombos à la tomate
Αρακάς|Peas with tomato and dill|Erbsen mit Tomate und Dill|Petits pois à la tomate et à l’aneth
Αγκινάρες αλά πολίτα|Artichokes with potatoes, carrots and lemon|Artischocken mit Kartoffeln, Karotten und Zitrone|Artichauts aux pommes de terre, carottes et citron
Αγκινάρες|Artichokes|Artischocken|Artichauts
Μπεκρή μεζέ|Bekri meze (meat stewed in wine)|Bekri meze (in Wein geschmortes Fleisch)|Bekri meze (viande mijotée au vin)
Τσιγαριαστό|Tsigariasto (Cretan meat, slow-cooked in olive oil)|Tsigariasto (kretisches Schmorfleisch in Olivenöl)|Tsigariasto (viande mijotée à l’huile d’olive, Crète)
Γαμοπίλαφο|Gamopilafo (Cretan wedding rice cooked in meat broth)|Gamopilafo (kretischer Hochzeitsreis in Fleischbrühe)|Gamopilafo (riz de noces crétois au bouillon de viande)
Σπανακόρυζο|Spinach rice|Spinatreis|Riz aux épinards
Λαχανοντολμάδες|Cabbage rolls with egg and lemon sauce|Kohlrouladen mit Ei-Zitronen-Sauce|Feuilles de chou farcies, sauce œuf-citron
Γιουβαρλάκια|Meatballs in egg and lemon sauce|Fleischbällchen in Ei-Zitronen-Sauce|Boulettes de viande, sauce œuf-citron
Σουτζουκάκια|Spiced meatballs in tomato sauce|Gewürzte Hackröllchen in Tomatensauce|Boulettes épicées à la sauce tomate
Σουτζουκάκια σμυρναίικα|Smyrna-style spiced meatballs in tomato sauce|Gewürzte Hackröllchen nach Smyrna-Art in Tomatensauce|Boulettes épicées à la façon de Smyrne, sauce tomate
Στιφάδο|Stifado (meat stew with small onions)|Stifado (Schmorfleisch mit kleinen Zwiebeln)|Stifado (ragoût de viande aux petits oignons)
Κουνέλι στιφάδο|Rabbit stew with small onions|Kaninchen mit kleinen Zwiebeln geschmort|Lapin mijoté aux petits oignons
Μοσχάρι κοκκινιστό|Beef in tomato sauce|Rindfleisch in Tomatensauce|Bœuf à la sauce tomate
Κοκκινιστό|Meat stewed in tomato sauce|In Tomatensauce geschmortes Fleisch|Viande mijotée à la sauce tomate
Μοσχάρι λεμονάτο|Beef in lemon sauce|Rindfleisch in Zitronensauce|Bœuf au citron
Γιουβέτσι|Giouvetsi (meat baked with orzo pasta)|Giouvetsi (Fleisch mit Kritharaki-Nudeln aus dem Ofen)|Giouvetsi (viande au four avec pâtes kritharaki)
Κολοκυθάκια γεμιστά|Stuffed courgettes|Gefüllte Zucchini|Courgettes farcies
Παστιτσάδα|Pastitsada (Corfu meat in spiced tomato sauce with pasta)|Pastitsada (Fleisch in gewürzter Tomatensauce mit Nudeln, aus Korfu)|Pastitsada (viande en sauce tomate épicée et pâtes, de Corfou)
Σοφρίτο|Sofrito (Corfu beef in garlic and wine sauce)|Sofrito (Rindfleisch in Knoblauch-Wein-Sauce, aus Korfu)|Sofrito (bœuf, sauce à l’ail et au vin, de Corfou)
Κρεατόπιτα|Meat pie|Fleischpastete|Feuilleté à la viande
Κόκορας κρασάτος|Rooster in wine sauce|Hahn in Weinsauce|Coq au vin
Κόκορας με χυλοπίτες|Rooster with egg noodles|Hahn mit Eiernudeln|Coq aux pâtes aux œufs
Κοτόπουλο κοκκινιστό|Chicken in tomato sauce|Hähnchen in Tomatensauce|Poulet à la sauce tomate
Κοτόπουλο λεμονάτο|Lemon chicken|Zitronenhähnchen|Poulet au citron
Κοτόπουλο φούρνου με πατάτες|Roast chicken with potatoes|Hähnchen aus dem Ofen mit Kartoffeln|Poulet rôti aux pommes de terre
Αρνάκι φούρνου|Roast lamb|Lamm aus dem Ofen|Agneau rôti
Αρνάκι λεμονάτο|Lamb in lemon sauce|Lamm in Zitronensauce|Agneau au citron
Κλέφτικο|Kleftiko (meat baked in paper)|Kleftiko (im Papier geschmortes Fleisch)|Kleftiko (viande en papillote)
Αρνί|Lamb|Lamm|Agneau
Αρνάκι|Lamb|Lamm|Agneau
Κουνέλι|Rabbit|Kaninchen|Lapin
Κόκορας κρασάτος με χυλοπίτες|Rooster in wine sauce with egg noodles|Hahn in Weinsauce mit Eiernudeln|Coq au vin et pâtes aux œufs
Κόκορας|Rooster|Hahn|Coq
Σαλιγκάρια|Snails|Schnecken|Escargots
Κατσίκι|Kid goat|Zicklein|Chevreau
Μοσχάρι|Beef|Rindfleisch|Bœuf
Χοιρινό|Pork|Schweinefleisch|Porc
Κοτόπουλο|Chicken|Hähnchen|Poulet
Αρνί κλέφτικο|Kleftiko (lamb slow-baked in paper)|Kleftiko (Lamm, im Papier langsam gegart)|Kleftiko (agneau cuit lentement en papillote)
Κατσικάκι λεμονάτο|Kid goat in lemon sauce|Zicklein in Zitronensauce|Chevreau au citron
Κατσικάκι φούρνου|Roast kid goat|Zicklein aus dem Ofen|Chevreau rôti
Αρνάκι φρικασέ|Lamb fricassee with lettuce, egg and lemon sauce|Lammfrikassee mit Römersalat und Ei-Zitronen-Sauce|Fricassée d’agneau, laitue et sauce œuf-citron
Χοιρινό με σέλινο|Pork with celery|Schweinefleisch mit Sellerie|Porc au céleri
Χοιρινό πρασοσέλινο|Pork with leek and celery|Schweinefleisch mit Lauch und Sellerie|Porc aux poireaux et au céleri
Τηγανιά|Tigania (pan-fried pork with lemon)|Tigania (Schweinefleisch aus der Pfanne mit Zitrone)|Tigania (porc sauté au citron)
Σπετσοφάι|Spetsofai (sausage with peppers)|Spetsofai (Wurst mit Paprika)|Spetsofai (saucisse aux poivrons)
Κοντοσούβλι|Kontosouvli (large pork pieces on the spit)|Kontosouvli (große Schweinestücke vom Spieß)|Kontosouvli (gros morceaux de porc à la broche)
Κοντοσούβλι κοτόπουλο|Kontosouvli (large chicken pieces on the spit)|Kontosouvli (große Hähnchenstücke vom Spieß)|Kontosouvli (gros morceaux de poulet à la broche)
Μπριζόλα λαιμού|Pork neck steak|Schweinenackensteak|Échine de porc grillée
Μπιφτέκι κοτόπουλο|Bifteki (grilled minced chicken patty)|Bifteki (gegrilltes Hacksteak vom Hähnchen)|Bifteki (poulet haché grillé)
Σουτζουκάκια σχάρας|Grilled spiced meatballs|Gegrillte gewürzte Hackröllchen|Boulettes épicées grillées
Κεμπάπ γιαουρτλού|Kebab with yoghurt and tomato sauce on pita bread|Kebab mit Joghurt und Tomatensauce auf Pitabrot|Kebab au yaourt et à la sauce tomate sur pain pita
Τηγανιά κοτόπουλο|Tigania (pan-fried chicken)|Tigania (Hähnchen aus der Pfanne)|Tigania (poulet sauté)
Πιτόγυρο|Gyros in pita bread|Gyros im Pitabrot|Gyros dans un pain pita
Αντικριστό|Antikristo (lamb roasted beside an open fire)|Antikristo (am offenen Feuer gebratenes Lamm)|Antikristo (agneau rôti devant le feu)
Σπληνάντερο|Splinantero (stuffed intestines on the spit)|Splinantero (gefüllter Darm vom Spieß)|Splinantero (boyaux farcis à la broche)
#Της ώρας|From the grill|Vom Grill|Grillades
Μπιφτέκι|Bifteki (grilled minced meat patty)|Bifteki (gegrilltes Hacksteak)|Bifteki (viande hachée grillée)
Μπιφτέκι μοσχαρίσιο|Bifteki (grilled minced beef patty)|Bifteki (gegrilltes Hacksteak vom Rind)|Bifteki (bœuf haché grillé)
Λαχανικά σχάρας|Grilled vegetables|Gegrilltes Gemüse|Légumes grillés
Χοτ ντογκ|Hot dog|Hotdog|Hot-dog
Μπιφτέκι γεμιστό|Bifteki stuffed with cheese (minced meat patty)|Bifteki, mit Käse gefüllt (Hacksteak)|Bifteki farci au fromage (viande hachée)
Κεφτεδάκια|Fried meatballs|Gebratene Fleischbällchen|Boulettes de viande frites
Παϊδάκια|Lamb chops|Lammkoteletts|Côtelettes d’agneau
Μπριζόλα χοιρινή|Pork chop|Schweinekotelett|Côte de porc
Μπριζόλα μοσχαρίσια|Beef steak on the bone|Rinderkotelett|Côte de bœuf
Μπριζόλα|Grilled chop|Gegrilltes Kotelett|Côte grillée
Πανσέτα|Grilled pork belly|Gegrillter Schweinebauch|Poitrine de porc grillée
Συκώτι|Liver|Leber|Foie
Χοιρινό κότσι|Pork knuckle|Schweinshaxe|Jarret de porc
Αρνί σούβλας|Spit-roast lamb|Lamm vom Spieß|Agneau à la broche
Κοτόπουλο σούβλας|Spit-roast chicken|Hähnchen vom Spieß|Poulet à la broche
Προβατίνα ψητή|Grilled mutton|Hammelfleisch vom Grill|Mouton grillé
Προβατίνα|Mutton|Hammelfleisch|Mouton
Σουβλάκι χοιρινό|Pork souvlaki|Schweine-Souvlaki|Souvlaki de porc
Σουβλάκι κοτόπουλο|Chicken souvlaki|Hähnchen-Souvlaki|Souvlaki de poulet
Καλαμάκι|Souvlaki skewer|Souvlaki-Spieß|Brochette de souvlaki
Καλαμάκι χοιρινό|Pork souvlaki skewer|Schweine-Souvlaki am Spieß|Brochette de porc
Καλαμάκι κοτόπουλο|Chicken souvlaki skewer|Hähnchen-Souvlaki am Spieß|Brochette de poulet
Τυλιχτό χοιρινό|Pork souvlaki in pita bread|Schweine-Souvlaki im Pitabrot|Souvlaki de porc dans un pain pita
Τυλιχτό κοτόπουλο|Chicken souvlaki in pita bread|Hähnchen-Souvlaki im Pitabrot|Souvlaki de poulet dans un pain pita
Πίτα μπιφτέκι|Bifteki (minced meat patty) in pita bread|Bifteki (Hacksteak) im Pitabrot|Bifteki (steak haché) dans un pain pita
Πίτα λουκάνικο|Sausage in pita bread|Wurst im Pitabrot|Saucisse dans un pain pita
Πίτα κεμπάπ|Kebab in pita bread|Kebab im Pitabrot|Kebab dans un pain pita
Πίτα λαχανικών|Vegetables in pita bread|Gemüse im Pitabrot|Légumes dans un pain pita
Πίτα με φαλάφελ|Falafel in pita bread|Falafel im Pitabrot|Falafels dans un pain pita
Σκεπαστή|Skepasti (filling between two pitas)|Skepasti (gefüllt zwischen zwei Pitas)|Skepasti (garniture entre deux pitas)
Σκεπαστή κοτόπουλο|Chicken skepasti (between two pitas)|Hähnchen-Skepasti (zwischen zwei Pitas)|Skepasti au poulet (entre deux pitas)
Σκεπαστή χοιρινό|Pork skepasti (between two pitas)|Schweine-Skepasti (zwischen zwei Pitas)|Skepasti au porc (entre deux pitas)
Γύρος|Gyros|Gyros|Gyros
Γύρος χοιρινός|Pork gyros|Schweine-Gyros|Gyros de porc
Γύρος κοτόπουλο|Chicken gyros|Hähnchen-Gyros|Gyros de poulet
Πίτα γύρο χοιρινό|Pork gyros in pita bread|Schweine-Gyros im Pitabrot|Gyros de porc dans un pain pita
Πίτα γύρο κοτόπουλο|Chicken gyros in pita bread|Hähnchen-Gyros im Pitabrot|Gyros de poulet dans un pain pita
Πίτα με σουβλάκι|Souvlaki in pita bread|Souvlaki im Pitabrot|Souvlaki dans un pain pita
Σκέτη πίτα|Plain pita bread|Pitabrot|Pain pita nature
Πίτα γύρο|Gyros in pita bread|Gyros im Pitabrot|Gyros dans un pain pita
Μερίδα γύρος|Gyros platter|Gyros-Teller|Assiette de gyros
Κεμπάπ|Kebab|Kebab|Kebab
Σουτζούκι|Spicy beef sausage|Würzige Rinderwurst|Saucisse de bœuf épicée
Φιλέτο κοτόπουλο|Chicken fillet|Hähnchenfilet|Filet de poulet
Κοτομπέικον|Chicken with bacon|Hähnchen mit Speck|Poulet au bacon
Κοτομπουκιές|Chicken nuggets|Hähnchennuggets|Nuggets de poulet
Μισό κοτόπουλο|Half chicken|Halbes Hähnchen|Demi-poulet
Φιλέτο μοσχαρίσιο|Beef fillet|Rinderfilet|Filet de bœuf
Φτερούγες κοτόπουλου|Chicken wings|Hähnchenflügel|Ailes de poulet
Κοτόπουλο σχάρας|Grilled chicken|Gegrilltes Hähnchen|Poulet grillé
Σνίτσελ|Schnitzel (breaded cutlet)|Schnitzel|Escalope panée
Σνίτσελ κοτόπουλο|Chicken schnitzel|Hähnchenschnitzel|Escalope de poulet panée
Μπέργκερ|Burger|Burger|Burger
Τσίζμπεργκερ|Cheeseburger|Cheeseburger|Cheeseburger
Μπέργκερ κοτόπουλο|Chicken burger|Hähnchenburger|Burger au poulet
Ψαρονέφρι|Pork tenderloin|Schweinefilet|Filet mignon de porc
Κοκορέτσι|Kokoretsi (lamb offal on the spit)|Kokoretsi (Lamminnereien vom Spieß)|Kokoretsi (abats d’agneau à la broche)
Ποικιλία κρεατικών|Mixed grill|Gemischte Grillplatte|Assortiment de grillades
#Ψάρια και θαλασσινά|Fish and seafood|Fisch und Meeresfrüchte|Poissons et fruits de mer
Χταπόδι ψητό|Grilled octopus|Gegrillter Oktopus|Poulpe grillé
Χταπόδι ξιδάτο|Octopus in vinegar|Oktopus in Essig|Poulpe au vinaigre
Καλαμαράκια τηγανητά|Fried squid|Frittierte Calamari|Calamars frits
Καλαμάρι ψητό|Grilled squid|Gegrillter Kalmar|Calamar grillé
Καλαμάρι γεμιστό|Stuffed squid|Gefüllter Kalmar|Calamar farci
Θράψαλο|Thrapsalo (flying squid)|Thrapsalo (Pfeilkalmar)|Thrapsalo (encornet)
Σουπιές με μελάνι|Cuttlefish in its ink|Sepia in eigener Tinte|Seiche à l’encre
Γαρίδες σαγανάκι|Prawns with tomato and feta|Garnelen mit Tomate und Feta|Crevettes à la tomate et à la feta
Γαρίδες ψητές|Grilled prawns|Gegrillte Garnelen|Crevettes grillées
Γαρίδες|Prawns|Garnelen|Crevettes
Σουπιές|Cuttlefish|Sepia|Seiche
Χταπόδι|Octopus|Oktopus|Poulpe
Χταπόδι στιφάδο|Octopus stew with small onions|Oktopus mit kleinen Zwiebeln geschmort|Poulpe mijoté aux petits oignons
Καλαμάρι|Squid|Kalmar|Calamar
Μπακαλιάρος τηγανητός|Fried cod|Frittierter Kabeljau|Morue frite
Σκουμπρί|Mackerel|Makrele|Maquereau
Γόπες|Bogue (small sea bream)|Gelbstriemen (kleine Brassen)|Bogues (petits poissons)
Λιθρίνι|Pandora (red sea bream)|Rotbrasse|Pageot
Σαργός|White sea bream|Geißbrasse|Sar
Ροφός|Dusky grouper|Brauner Zackenbarsch|Mérou brun
Γλώσσα φιλέτο|Sole fillet|Seezungenfilet|Filet de sole
Πέστροφα|Trout|Forelle|Truite
Αχινοσαλάτα|Sea urchin salad|Seeigelsalat|Salade d’oursins
Συναγρίδα|Dentex|Zahnbrasse|Denté
Ψάρι|Fish|Fisch|Poisson
Ψάρι ημέρας|Fish of the day|Fisch des Tages|Poisson du jour
Μπακαλιάρος|Cod|Kabeljau|Cabillaud
Καραβίδες|Langoustines|Kaisergranat (Scampi)|Langoustines
Αστακός|Lobster|Languste|Langouste
Γαριδομακαρονάδα|Spaghetti with prawns|Spaghetti mit Garnelen|Spaghetti aux crevettes
Αστακομακαρονάδα|Spaghetti with lobster|Spaghetti mit Languste|Spaghetti à la langouste
Μακαρονάδα με θαλασσινά|Spaghetti with seafood|Spaghetti mit Meeresfrüchten|Spaghetti aux fruits de mer
Μύδια αχνιστά|Steamed mussels|Gedämpfte Miesmuscheln|Moules à la vapeur
Μύδια σαγανάκι|Mussels with tomato and feta|Miesmuscheln mit Tomate und Feta|Moules à la tomate et à la feta
Γαύρος τηγανητός|Fried anchovies|Frittierte Sardellen|Anchois frits
Γαύρος μαρινάτος|Marinated anchovies|Marinierte Sardellen|Anchois marinés
Σαρδέλες ψητές|Grilled sardines|Gegrillte Sardinen|Sardines grillées
Σαρδέλες|Sardines|Sardinen|Sardines
Κολιός|Chub mackerel|Mittelmeermakrele|Maquereau
Σαφρίδι|Horse mackerel|Stöcker|Chinchard
Μαρίδες|Fried picarel (small whole fish)|Frittierte Schnauzenbrassen (kleine ganze Fische)|Picarels frits (petits poissons entiers)
Αθερίνα|Fried whitebait|Frittierte Ährenfische|Petite friture
Μπακαλιάρος σκορδαλιά|Fried cod with garlic dip|Frittierter Kabeljau mit Knoblauchcreme|Morue frite et purée à l’ail
Τσιπούρα|Sea bream|Goldbrasse (Dorade)|Daurade
Λαβράκι|Sea bass|Wolfsbarsch|Bar (loup de mer)
Μπαρμπούνια|Red mullet|Rote Meerbarben|Rougets
Κουτσομούρα|Small red mullet|Kleine Meerbarben|Petits rougets
Φαγκρί|Red porgy|Sackbrasse|Pagre
Σφυρίδα|White grouper|Weißer Zackenbarsch|Mérou blanc
Ξιφίας|Swordfish|Schwertfisch|Espadon
Τόνος|Tuna|Thunfisch|Thon
Σολομός|Salmon|Lachs|Saumon
Σολομός ψητός|Grilled salmon|Gegrillter Lachs|Saumon grillé
Λακέρδα|Lakerda (salt-cured bonito)|Lakerda (in Salz gereifter Bonito)|Lakerda (bonite salée)
Ποικιλία θαλασσινών|Seafood platter|Meeresfrüchteplatte|Assortiment de fruits de mer
#Πίτες και ζυμαρικά|Pies and pasta|Teigpasteten und Nudeln|Feuilletés et pâtes
Τυρόπιτα κουρού|Cheese pie in shortcrust pastry|Käsepastete aus Mürbeteig|Feuilleté au fromage en pâte brisée
Κασερόπιτα|Kasseri cheese pie|Pastete mit Kasseri-Käse|Feuilleté au fromage kasseri
Τυρόπιτα|Cheese pie|Käsepastete|Feuilleté au fromage
Ζαμπονοτυρόπιτα|Ham and cheese pie|Pastete mit Schinken und Käse|Feuilleté au jambon et au fromage
Λουκανικόπιτα|Sausage roll|Würstchen im Blätterteig|Feuilleté à la saucisse
Σπανακόπιτα|Spinach pie|Spinatpastete|Feuilleté aux épinards
Καλιτσούνια|Kalitsounia (small Cretan cheese or herb pies)|Kalitsounia (kleine kretische Käse- oder Kräutertaschen)|Kalitsounia (petits chaussons crétois au fromage ou aux herbes)
Σφακιανή πίτα|Sfakian pie (thin cheese pie with honey)|Sfakia-Pita (dünner Käsefladen mit Honig)|Galette de Sfakia (au fromage et au miel)
Πεϊνιρλί|Peinirli (boat-shaped cheese bread)|Peinirli (Käsebrot in Schiffchenform)|Peinirli (pain au fromage en forme de barque)
Πίτσα μαργαρίτα|Pizza Margherita|Pizza Margherita|Pizza margherita
Πίτσα|Pizza|Pizza|Pizza
Πίτσα σπέσιαλ|Special pizza|Pizza Spezial|Pizza spéciale
Πίτσα πεπερόνι|Pepperoni pizza|Pizza mit Peperoni-Salami|Pizza au pepperoni
Πίτσα χωριάτικη|Country-style pizza|Pizza nach Bauernart|Pizza campagnarde
Πίτσα τέσσερα τυριά|Four-cheese pizza|Pizza mit vier Käsesorten|Pizza aux quatre fromages
Πίτσα λαχανικών|Vegetable pizza|Gemüsepizza|Pizza aux légumes
Πίτσα ζαμπόν|Ham pizza|Pizza mit Schinken|Pizza au jambon
Λαζάνια|Lasagne|Lasagne|Lasagnes
Μπρουσκέτα|Bruschetta|Bruschetta|Bruschetta
Σπανακοτυρόπιτα|Spinach and feta pie|Spinat-Feta-Pastete|Feuilleté épinards-feta
Χορτόπιτα|Pie with wild greens|Pastete mit Wildgemüse|Feuilleté aux herbes sauvages
Κοτόπιτα|Chicken pie|Hähnchenpastete|Feuilleté au poulet
Πρασόπιτα|Leek pie|Lauchpastete|Feuilleté aux poireaux
Μακαρόνια με κιμά|Spaghetti with minced meat sauce|Spaghetti mit Hackfleischsauce|Spaghetti à la viande hachée
Μακαρόνια ναπολιτέν|Spaghetti with tomato sauce|Spaghetti mit Tomatensauce|Spaghetti à la sauce tomate
Μακαρόνια|Spaghetti|Spaghetti|Spaghetti
Μακαρονάδα|Spaghetti|Spaghetti|Spaghetti
Καρμπονάρα|Spaghetti carbonara|Spaghetti Carbonara|Spaghetti carbonara
Μπολονέζ|Spaghetti Bolognese|Spaghetti Bolognese|Spaghetti bolognaise
Αραμπιάτα|Pasta in spicy tomato sauce|Nudeln in scharfer Tomatensauce|Pâtes à la sauce tomate pimentée
Λιγκουίνι θαλασσινών|Seafood linguine|Linguine mit Meeresfrüchten|Linguine aux fruits de mer
Πέννες|Penne|Penne|Penne
Ταλιατέλες|Tagliatelle|Tagliatelle|Tagliatelles
Ραβιόλια|Ravioli|Ravioli|Raviolis
Σκιουφιχτά|Skioufichta (hand-rolled Cretan pasta)|Skioufichta (handgerollte kretische Nudeln)|Skioufichta (pâtes crétoises roulées à la main)
Κριθαρότο|Orzo pasta cooked like risotto|Kritharaki-Nudeln nach Risotto-Art|Pâtes kritharaki façon risotto
Κριθαρότο γαρίδες|Orzo pasta with prawns, cooked like risotto|Kritharaki-Nudeln mit Garnelen nach Risotto-Art|Pâtes kritharaki aux crevettes façon risotto
Κριθαρότο θαλασσινών|Orzo pasta with seafood, cooked like risotto|Kritharaki-Nudeln mit Meeresfrüchten nach Risotto-Art|Pâtes kritharaki aux fruits de mer façon risotto
Χυλοπίτες|Hylopites (traditional egg pasta)|Hylopites (traditionelle Eiernudeln)|Hylopites (pâtes traditionnelles aux œufs)
Ριζότο|Risotto|Risotto|Risotto
Ριζότο θαλασσινών|Seafood risotto|Meeresfrüchterisotto|Risotto aux fruits de mer
Ριζότο μανιταριών|Mushroom risotto|Pilzrisotto|Risotto aux champignons
Ρύζι|Rice|Reis|Riz
#Γλυκά|Desserts|Nachspeisen|Desserts
Μπακλαβάς|Baklava (filo, nuts and syrup)|Baklava (Filoteig, Nüsse und Sirup)|Baklava (pâte filo, noix et sirop)
Κανταΐφι|Kataifi (shredded pastry with nuts and syrup)|Kataifi (Fadenteig mit Nüssen und Sirup)|Kataïfi (cheveux d’ange, noix et sirop)
Γαλακτομπούρεκο|Galaktoboureko (custard in filo with syrup)|Galaktoboureko (Grießcreme in Filoteig mit Sirup)|Galaktoboureko (crème de semoule en pâte filo, sirop)
Ραβανί|Ravani (semolina cake with syrup)|Ravani (Grießkuchen mit Sirup)|Ravani (gâteau de semoule au sirop)
Πορτοκαλόπιτα|Orange cake with syrup|Orangenkuchen mit Sirup|Gâteau à l’orange et au sirop
Καρυδόπιτα|Walnut cake with syrup|Walnusskuchen mit Sirup|Gâteau aux noix et au sirop
Λουκουμάδες|Loukoumades (small doughnuts with honey)|Loukoumades (kleine Krapfen mit Honig)|Loukoumades (petits beignets au miel)
Ρυζόγαλο|Rice pudding|Milchreis|Riz au lait
Γιαούρτι με μέλι|Yoghurt with honey|Joghurt mit Honig|Yaourt au miel
Γιαούρτι με μέλι και καρύδια|Yoghurt with honey and walnuts|Joghurt mit Honig und Walnüssen|Yaourt au miel et aux noix
Χαλβάς|Halva|Halva|Halva
Κρέμα καραμελέ|Crème caramel|Karamellpudding|Crème caramel
Σοκολατόπιτα|Chocolate cake|Schokoladenkuchen|Gâteau au chocolat
Μηλόπιτα|Apple pie|Apfelkuchen|Tarte aux pommes
Κέικ|Cake|Kuchen|Cake
Κουραμπιέδες|Kourabiedes (almond shortbread in icing sugar)|Kourabiedes (Mandelgebäck in Puderzucker)|Kourabiédès (sablés aux amandes et sucre glace)
Μελομακάρονα|Melomakarona (honey biscuits with walnuts)|Melomakarona (Honiggebäck mit Walnüssen)|Mélomakarona (biscuits au miel et aux noix)
Δίπλες|Diples (fried pastry with honey and walnuts)|Diples (frittiertes Gebäck mit Honig und Walnüssen)|Diplès (pâte frite au miel et aux noix)
Σάμαλι|Samali (semolina cake with syrup and mastic)|Samali (Grießkuchen mit Sirup und Mastix)|Samali (gâteau de semoule au sirop et au mastic)
Βασιλόπιτα|Vasilopita (New Year’s cake)|Vasilopita (Neujahrskuchen)|Vassilopita (gâteau du Nouvel An)
Τσουρέκι|Tsoureki (sweet plaited bread)|Tsoureki (süßer Hefezopf)|Tsouréki (brioche tressée)
Κουλουράκια|Koulourakia (Greek biscuits)|Koulourakia (griechische Kekse)|Koulourakia (biscuits grecs)
Κουλουράκια πορτοκαλιού|Orange biscuits|Orangenkekse|Biscuits à l’orange
Τούρτα|Cake|Torte|Gâteau
Τούρτα σοκολάτας|Chocolate cake|Schokoladentorte|Gâteau au chocolat
Πάστα σοκολάτας|Slice of chocolate cake|Stück Schokoladentorte|Part de gâteau au chocolat
Πάστα αμυγδάλου|Slice of almond cake|Stück Mandeltorte|Part de gâteau aux amandes
Τούρτα αμυγδάλου|Almond cake|Mandeltorte|Gâteau aux amandes
Κέικ σοκολάτας|Chocolate loaf cake|Schokoladenkuchen|Cake au chocolat
Τάρτα σοκολάτας|Chocolate tart|Schokoladentarte|Tarte au chocolat
Τάρτα φρούτων|Fruit tart|Obsttörtchen|Tarte aux fruits
Τάρτα λεμόνι|Lemon tart|Zitronentarte|Tarte au citron
Εκλέρ|Éclair|Eclair|Éclair
Μπράουνι|Brownie|Brownie|Brownie
Σουφλέ σοκολάτας|Chocolate soufflé|Schokoladensoufflé|Soufflé au chocolat
Παγωτό μπάλα|Scoop of ice cream|Kugel Eis|Boule de glace
1 μπάλα|1 scoop|1 Kugel|1 boule
2 μπάλες|2 scoops|2 Kugeln|2 boules
3 μπάλες|3 scoops|3 Kugeln|3 boules
Κοτομπουκιές με πατάτες|Chicken nuggets with chips (French fries)|Hähnchennuggets mit Pommes frites|Nuggets de poulet et frites
Μακαρόνια με σάλτσα|Spaghetti with tomato sauce|Spaghetti mit Tomatensauce|Spaghetti à la sauce tomate
Πρωινό για δύο|Breakfast for two|Frühstück für zwei|Petit-déjeuner pour deux
Γρανίτα|Granita (crushed-ice drink)|Granita (Getränk mit gestoßenem Eis)|Granité
Γλυκό|Dessert|Nachspeise|Dessert
Γλυκό ημέρας|Dessert of the day|Nachspeise des Tages|Dessert du jour
Παγωτό|Ice cream|Eis|Glace
Γλυκό του κουταλιού|Fruit preserved in syrup|In Sirup eingelegte Früchte|Fruits confits au sirop
Μπουγάτσα με κρέμα|Bougatsa with custard|Bougatsa mit Vanillecreme|Bougatsa à la crème pâtissière
Εκμέκ κανταΐφι|Ekmek kataifi (syrupy pastry with custard and cream)|Ekmek Kataifi (Fadenteig mit Sirup, Creme und Sahne)|Ekmek kataïfi (cheveux d’ange au sirop, crème et chantilly)
Μιλφέιγ|Mille-feuille|Mille-feuille|Mille-feuille
Προφιτερόλ|Profiteroles|Profiteroles|Profiteroles
Τσιζκέικ|Cheesecake|Cheesecake|Cheesecake
Φρουτοσαλάτα|Fruit salad|Obstsalat|Salade de fruits
Φρούτα εποχής|Seasonal fruit|Obst der Saison|Fruits de saison
Καρπούζι|Watermelon|Wassermelone|Pastèque
Πεπόνι|Melon|Melone|Melon
Πανακότα|Panna cotta|Panna cotta|Panna cotta
#Πρωινό και καφέδες|Breakfast and coffee|Frühstück und Kaffee|Petit-déjeuner et cafés
Καφές|Coffee|Kaffee|Café
Ελληνικός καφές|Greek coffee|Griechischer Kaffee|Café grec
Ελληνικός διπλός|Double Greek coffee|Doppelter griechischer Kaffee|Double café grec
Φραπέ|Frappé (iced instant coffee)|Frappé (kalter Schaumkaffee)|Frappé (café glacé mousseux)
Φρέντο εσπρέσο|Freddo espresso (iced)|Freddo Espresso (kalt)|Freddo espresso (glacé)
Φρέντο καπουτσίνο|Freddo cappuccino (iced)|Freddo Cappuccino (kalt)|Freddo cappuccino (glacé)
Εσπρέσο|Espresso|Espresso|Expresso
Εσπρέσο διπλός|Double espresso|Doppelter Espresso|Double expresso
Καπουτσίνο|Cappuccino|Cappuccino|Cappuccino
Λάτε|Latte|Latte|Latte
Καφές φίλτρου|Filter coffee|Filterkaffee|Café filtre
Νες καφέ|Instant coffee|Instantkaffee|Café instantané
Τσάι του βουνού|Greek mountain tea|Griechischer Bergtee|Thé de montagne grec
Κρύο τσάι|Iced tea|Eistee|Thé glacé
Τσάι|Tea|Tee|Thé
Ζεστή σοκολάτα|Hot chocolate|Heiße Schokolade|Chocolat chaud
Σοκολάτα|Chocolate|Schokolade|Chocolat
Κρύα σοκολάτα|Iced chocolate|Kalte Schokolade|Chocolat froid
Χαμομήλι|Camomile tea|Kamillentee|Camomille
Φυσικός χυμός πορτοκάλι|Fresh orange juice|Frisch gepresster Orangensaft|Jus d’orange frais
Παγωμένο τσάι|Iced tea|Eistee|Thé glacé
Χυμός πορτοκάλι|Orange juice|Orangensaft|Jus d’orange
Χυμός|Juice|Saft|Jus
Γάλα|Milk|Milch|Lait
Κουλούρι|Koulouri (sesame bread ring)|Koulouri (Sesamkringel)|Koulouri (anneau de pain au sésame)
Μπουγάτσα|Bougatsa (warm filo pastry with filling)|Bougatsa (warmes, gefülltes Filogebäck)|Bougatsa (feuilleté chaud garni)
Μπουγάτσα με τυρί|Bougatsa with cheese|Bougatsa mit Käse|Bougatsa au fromage
Μπουγάτσα με κιμά|Bougatsa with minced meat|Bougatsa mit Hackfleisch|Bougatsa à la viande hachée
Κουλούρι Θεσσαλονίκης|Thessaloniki sesame bread ring|Sesamkringel aus Thessaloniki|Anneau de pain au sésame de Thessalonique
Λαγάνα|Lagana (flat bread with sesame)|Lagana (Fladenbrot mit Sesam)|Lagana (pain plat au sésame)
Σταφιδόψωμο|Raisin bread|Rosinenbrot|Pain aux raisins secs
Ελιόψωμο|Olive bread|Olivenbrot|Pain aux olives
Παξιμάδια|Rusks|Zwieback|Biscottes
Αυγά ποσέ|Poached eggs|Pochierte Eier|Œufs pochés
Αυγά μπένεντικτ|Eggs Benedict|Eier Benedict|Œufs bénédicte
Αυγά με μπέικον|Bacon and eggs|Eier mit Speck|Œufs au bacon
Αβοκάντο τοστ|Avocado toast|Avocadotoast|Toast à l’avocat
Πανκέικ|Pancakes|Pancakes|Pancakes
Κρουασάν σοκολάτας|Chocolate croissant|Schokoladencroissant|Croissant au chocolat
Κρουασάν ζαμπόν τυρί|Ham and cheese croissant|Croissant mit Schinken und Käse|Croissant jambon-fromage
Χυμός μήλο|Apple juice|Apfelsaft|Jus de pomme
Χυμός ρόδι|Pomegranate juice|Granatapfelsaft|Jus de grenade
Χυμός λεμόνι|Lemon juice|Zitronensaft|Jus de citron
Μιλκσέικ σοκολάτα|Chocolate milkshake|Schokoladenmilchshake|Milk-shake au chocolat
Μιλκσέικ φράουλα|Strawberry milkshake|Erdbeermilchshake|Milk-shake à la fraise
Μιλκσέικ βανίλια|Vanilla milkshake|Vanillemilchshake|Milk-shake à la vanille
Μπαγκέτα|Baguette sandwich|Belegtes Baguette|Sandwich baguette
Φυσικός χυμός|Fresh juice|Frisch gepresster Saft|Jus de fruits frais
Ανάμεικτος χυμός|Mixed fruit juice|Gemischter Fruchtsaft|Jus de fruits mélangés
Μιλκσέικ|Milkshake|Milchshake|Milk-shake
Τοστ|Toasted sandwich|Toast|Croque
Κλαμπ σάντουιτς|Club sandwich|Clubsandwich|Club sandwich
Τοστ ζαμπόν τυρί|Toasted ham and cheese sandwich|Toast mit Schinken und Käse|Croque jambon-fromage
Σάντουιτς|Sandwich|Sandwich|Sandwich
Ομελέτα|Omelette|Omelett|Omelette
Ομελέτα με τυρί|Cheese omelette|Omelett mit Käse|Omelette au fromage
Μπέικον|Bacon|Bacon|Bacon
Στραπατσάδα|Strapatsada (scrambled eggs with tomato)|Strapatsada (Rührei mit Tomate)|Strapatsada (œufs brouillés à la tomate)
Αυγά μάτια|Fried eggs|Spiegeleier|Œufs au plat
Βάφλα|Waffle|Waffel|Gaufre
Κρέπα|Crêpe|Crêpe|Crêpe
Κρέπα με μέλι|Crêpe with honey|Crêpe mit Honig|Crêpe au miel
Κρουασάν|Croissant|Croissant|Croissant
Κρουασάν βουτύρου|Butter croissant|Buttercroissant|Croissant au beurre
Βούτυρο και μαρμελάδα|Butter and jam|Butter und Marmelade|Beurre et confiture
Μέλι|Honey|Honig|Miel
Βούτυρο|Butter|Butter|Beurre
Μαρμελάδα|Jam|Marmelade|Confiture
#Ποτά|Drinks|Getränke|Boissons
Νερό|Water|Wasser|Eau
Νερό μεγάλο|Large bottle of water|Große Flasche Wasser|Grande bouteille d’eau
Εμφιαλωμένο νερό|Bottled water|Flaschenwasser|Eau en bouteille
Ανθρακούχο νερό|Sparkling water|Mineralwasser mit Kohlensäure|Eau gazeuse
Αναψυκτικό|Soft drink|Erfrischungsgetränk|Boisson sans alcool
Σόδα|Soda water|Sodawasser|Eau gazeuse
Τόνικ|Tonic water|Tonic Water|Tonic
Κόκα Κόλα|Coca-Cola|Coca-Cola|Coca-Cola
Κρασί λευκό|White wine|Weißwein|Vin blanc
Κρασί|Wine|Wein|Vin
Κρασί κόκκινο|Red wine|Rotwein|Vin rouge
Κρασί ροζέ|Rosé wine|Roséwein|Vin rosé
Ασύρτικο|Assyrtiko (white wine)|Assyrtiko (Weißwein)|Assyrtiko (vin blanc)
Μοσχοφίλερο|Moschofilero (white wine)|Moschofilero (Weißwein)|Moschofilero (vin blanc)
Μαλαγουζιά|Malagousia (white wine)|Malagousia (Weißwein)|Malagousia (vin blanc)
Σαββατιανό|Savatiano (white wine)|Savatiano (Weißwein)|Savatiano (vin blanc)
Ροδίτης|Roditis (white wine)|Roditis (Weißwein)|Roditis (vin blanc)
Βιδιανό|Vidiano (white wine)|Vidiano (Weißwein)|Vidiano (vin blanc)
Ρομπόλα|Robola (white wine)|Robola (Weißwein)|Robola (vin blanc)
Αθήρι|Athiri (white wine)|Athiri (Weißwein)|Athiri (vin blanc)
Αγιωργίτικο|Agiorgitiko (red wine)|Agiorgitiko (Rotwein)|Agiorgitiko (vin rouge)
Ξινόμαυρο|Xinomavro (red wine)|Xinomavro (Rotwein)|Xinomavro (vin rouge)
Μαυροδάφνη|Mavrodaphne (sweet wine)|Mavrodaphne (Süßwein)|Mavrodaphne (vin doux)
Βινσάντο|Vinsanto (sweet wine)|Vinsanto (Süßwein)|Vinsanto (vin doux)
Χύμα κρασί|House wine|Offener Wein|Vin de la maison
Ρετσίνα|Retsina (white wine with pine resin)|Retsina (geharzter Weißwein)|Retsina (vin blanc résiné)
Ούζο|Ouzo|Ouzo|Ouzo
Τσίπουρο|Tsipouro (grape spirit)|Tsipouro (Tresterbrand)|Tsipouro (eau-de-vie de marc)
Τσικουδιά|Tsikoudia (Cretan grape spirit)|Tsikoudia (kretischer Tresterbrand)|Tsikoudia (eau-de-vie de marc crétoise)
Κρασί χύμα λευκό|White house wine|Weißer Hauswein|Vin blanc maison
Κρασί χύμα (1 λίτρο)|House wine (1 litre)|Offener Wein (1 Liter)|Vin en carafe (1 litre)
Κρασί χύμα (½ λίτρο)|House wine (½ litre)|Offener Wein (½ Liter)|Vin en carafe (½ litre)
Κρασί χύμα κόκκινο|Red house wine|Roter Hauswein|Vin rouge maison
Τεκίλα|Tequila|Tequila|Tequila
Λικέρ|Liqueur|Likör|Liqueur
Κονιάκ|Brandy|Weinbrand|Brandy
Μπίρα χωρίς αλκοόλ|Alcohol-free beer|Alkoholfreies Bier|Bière sans alcool
Μπίρα Μύθος|Mythos beer|Mythos (Bier)|Bière Mythos
Μπίρα Άλφα|Alfa beer|Alfa (Bier)|Bière Alfa
Μπίρα Φιξ|Fix beer|Fix (Bier)|Bière Fix
Μπίρα Μάμος|Mamos beer|Mamos (Bier)|Bière Mamos
Μπίρα Βεργίνα|Vergina beer|Vergina (Bier)|Bière Vergina
Μπίρα Νήσος|Nissos beer|Nissos (Bier)|Bière Nissos
Μπίρα Άμστελ|Amstel beer|Amstel (Bier)|Bière Amstel
Μπίρα Χάινεκεν|Heineken beer|Heineken (Bier)|Bière Heineken
Μπίρα Κάιζερ|Kaiser beer|Kaiser (Bier)|Bière Kaiser
Μεταλλικό νερό|Mineral water|Mineralwasser|Eau minérale
Τσίπουρο με γλυκάνισο|Tsipouro with anise|Tsipouro mit Anis|Tsipouro à l’anis
Τσίπουρο Τυρνάβου|Tsipouro from Tyrnavos (grape spirit)|Tsipouro aus Tyrnavos (Tresterbrand)|Tsipouro de Tyrnavos (eau-de-vie de marc)
Ούζο Πλωμάρι|Plomari ouzo|Ouzo Plomari|Ouzo Plomari
Τζιν τόνικ|Gin and tonic|Gin Tonic|Gin tonic
Ρούμι|Rum|Rum|Rhum
Σαγκριά|Sangria|Sangria|Sangria
Ρακή|Raki (grape spirit from Crete)|Raki (Tresterbrand aus Kreta)|Raki (eau-de-vie de Crète)
Ρακόμελο|Rakomelo (warm raki with honey)|Rakomelo (warmer Raki mit Honig)|Rakomelo (raki chaud au miel)
Μαστίχα|Mastiha liqueur|Mastix-Likör|Liqueur de mastic
Ουίσκι|Whisky|Whisky|Whisky
Βότκα|Vodka|Wodka|Vodka
Τζιν|Gin|Gin|Gin
Μπίρα βαρελίσια|Draught beer|Bier vom Fass|Bière pression
Μπίρα|Beer|Bier|Bière
Λεμονάδα|Lemonade|Zitronenlimonade|Limonade
Πορτοκαλάδα|Orangeade|Orangenlimonade|Orangeade
Βυσσινάδα|Sour cherry drink|Sauerkirschgetränk|Boisson à la griotte
Σπιτική λεμονάδα|Home-made lemonade|Hausgemachte Zitronenlimonade|Citronnade maison`;
const groups = []; for (const l of LIST.split('\n')) { const [el, en, de, fr] = l.replace(/^#/, '').split('|'); l[0] === '#' ? groups.push({ el, en, de, fr, i: [] }) : groups.at(-1).i.push({ el, en, de, fr }); }
// other names for the same thing
const ALSO = { 'τονοσαλατα': 'Σαλάτα με τόνο', 'γαριδες σχαρας': 'Γαρίδες ψητές', 'καλαμαρι σχαρας': 'Καλαμάρι ψητό', 'σαρδελες σχαρας': 'Σαρδέλες ψητές', 'χταποδι στα καρβουνα': 'Χταπόδι ψητό', 'παντζαροσαλατα': 'Παντζάρια', 'ποικιλια κρεατων': 'Ποικιλία κρεατικών', 'μιξ γκριλ': 'Ποικιλία κρεατικών', 'γιουβετσι μοσχαρι': 'Γιουβέτσι', 'παιδακια αρνισια': 'Παϊδάκια', 'κοκτειλς': 'Κοκτέιλ', 'ψητα της ωρας': 'Της ώρας', 'κρεατα': 'Κρεατικά', 'χωριατικο': 'Ψωμί χωριάτικο', 'ολικης': 'Ψωμί ολικής', 'drinks': 'Ποτά', 'κρασι κιλο': 'Κρασί χύμα (1 λίτρο)', 'κρασι μισοκιλο': 'Κρασί χύμα (½ λίτρο)', 'γιγαντες φουρνου': 'Γίγαντες', 'γιγαντες στο φουρνο': 'Γίγαντες', 'προβατινα στα καρβουνα': 'Προβατίνα ψητή', 'φετα στο φουρνο': 'Φέτα ψητή', 'φετα φουρνου': 'Φέτα ψητή', 'pancakes': 'Πανκέικ', 'pancake': 'Πανκέικ', 'brunch': 'Μπραντς', 'extra': 'Έξτρα', 'κρυοι μεζεδες': 'Κρύα μεζεδάκια', 'ζεστοι μεζεδες': 'Ζεστά μεζεδάκια', 'ταραμας λευκος': 'Ταραμοσαλάτα', 'λευκος ταραμας': 'Ταραμοσαλάτα', 'ταραμας': 'Ταραμοσαλάτα', 'μυθος': 'Μπίρα Μύθος', 'αλφα': 'Μπίρα Άλφα', 'φιξ': 'Μπίρα Φιξ', 'βεργινα': 'Μπίρα Βεργίνα', 'μαμος': 'Μπίρα Μάμος', 'νησος': 'Μπίρα Νήσος', 'αμστελ': 'Μπίρα Άμστελ', 'χαινεκεν': 'Μπίρα Χάινεκεν', 'καιζερ': 'Μπίρα Κάιζερ', 'σπετζοφαι': 'Σπετσοφάι', 'καγιανας': 'Στραπατσάδα', 'γυρος μεριδα': 'Μερίδα γύρος', 'πιτα καλαμακι': 'Πίτα με σουβλάκι', 'πανσετακια': 'Πανσέτα', 'κηπουρου': 'Σαλάτα κηπουρού', 'σαλατα σεφ': 'Σαλάτα του σεφ', 'σαλατα κοτοπουλο': 'Σαλάτα με κοτόπουλο', 'σαλατα τονου': 'Σαλάτα με τόνο', 'σαλατα με ροκα και παρμεζανα': 'Ρόκα παρμεζάνα', 'ροκα και παρμεζανα': 'Ρόκα παρμεζάνα', 'χορτα εποχης': 'Χόρτα', 'λευκο κρασι χυμα': 'Κρασί χύμα λευκό', 'κοκκινο κρασι χυμα': 'Κρασί χύμα κόκκινο', 'χωριατικο ψωμι': 'Ψωμί χωριάτικο', 'ψωμι με προζυμι': 'Προζυμένιο ψωμί', 'καισαρα': 'Σαλάτα του Καίσαρα', 'σαλατα καισαρα': 'Σαλάτα του Καίσαρα', 'χταποδι σχαρας': 'Χταπόδι ψητό', 'χταποδι στη σχαρα': 'Χταπόδι ψητό', 'λαχανικα στη σχαρα': 'Λαχανικά σχάρας', 'εκμεκ': 'Εκμέκ κανταΐφι', 'σοκολατα ζεστη': 'Ζεστή σοκολάτα', 'σοκολατα κρυα': 'Κρύα σοκολάτα', 'χωριατικη σαλατα': 'Χωριάτικη', 'ελληνικη σαλατα': 'Χωριάτικη', 'μαρουλοσαλατα': 'Μαρούλι', 'λαχανοσαλατα': 'Λάχανο καρότο', 'αγγουροντοματα': 'Ντομάτα αγγούρι', 'πατατες': 'Πατάτες τηγανητές', 'κολοκυθακια': 'Κολοκυθάκια τηγανητά', 'καλαμαρακια': 'Καλαμαράκια τηγανητά', 'κοτοπουλο σχαρα': 'Κοτόπουλο σχάρας', 'κοτοπουλο στη σχαρα': 'Κοτόπουλο σχάρας', 'κεφτεδακια τηγανητα': 'Κεφτεδάκια', 'γαυρος': 'Γαύρος τηγανητός', 'κεφτεδες': 'Κεφτεδάκια', 'σουβλακι': 'Καλαμάκι', 'φρεντο': 'Φρέντο εσπρέσο', 'μυδια': 'Μύδια αχνιστά', 'μακαροναδα γαριδες': 'Γαριδομακαρονάδα', 'τσιπουρο χωρις γλυκανισο': 'Τσίπουρο', 'πορτοκαλι χυμος': 'Χυμός πορτοκάλι', 'κυριως': 'Κυρίως πιάτα', 'επιδορπιο': 'Επιδόρπια', 'κρεατα': 'Κρεατικά', 'φτερουγες': 'Φτερούγες κοτόπουλου', 'σιζαρ': 'Σαλάτα του Καίσαρα', 'σουπια': 'Σουπιές', 'ρακι': 'Ρακή', 'χαμπουργκερ': 'Μπέργκερ', 'σχαρας': 'Ψητά', 'στη σχαρα': 'Ψητά', 'παιδικα': 'Παιδικό μενού', 'ροζε': 'Κρασί ροζέ', 'γλυκο της ημερας': 'Γλυκό ημέρας', 'σουπα της ημερας': 'Σούπα ημέρας', 'ψαρι της ημερας': 'Ψάρι ημέρας', 'σεφ προτεινει': 'Προτάσεις του σεφ', 'σαλατα σιζαρ': 'Σαλάτα του Καίσαρα', 'ψαρικα': 'Ψάρια', 'καφεδες ροφηματα': 'Καφέδες και ροφήματα', 'πρωινα': 'Πρωινό', 'ελληνικος': 'Ελληνικός καφές', 'φραπες': 'Φραπέ', 'φιλτρου': 'Καφές φίλτρου', 'νες': 'Νες καφέ', 'ιμαμ': 'Ιμάμ μπαϊλντί', 'πιτα γυρος': 'Πίτα γύρο', 'πιτα γυρος χοιρινος': 'Πίτα γύρο χοιρινό', 'πιτα γυρος κοτοπουλο': 'Πίτα γύρο κοτόπουλο', 'πιτα σουβλακι': 'Πίτα με σουβλάκι', 'γυρος πιτα': 'Πίτα γύρο', 'γυρος σε πιτα': 'Πίτα γύρο', 'ρεβυθια': 'Ρεβίθια', 'αρνι στο φουρνο': 'Αρνάκι φούρνου', 'αρνι φουρνου': 'Αρνάκι φούρνου', 'ναπολιτανα': 'Μακαρόνια ναπολιτέν', 'αυγα τηγανητα': 'Αυγά μάτια', 'coca cola': 'Κόκα Κόλα', 'ψωμι κουβερ': 'Κουβέρ', 'κουβερ ψωμι': 'Κουβέρ', 'μπιρα βαρελι': 'Μπίρα βαρελίσια', 'κοτοπουλο στον φουρνο με πατατες': 'Κοτόπουλο φούρνου με πατάτες' };
// a half stays a half: without it «½ λίτρο» and «λίτρο» would be the same wine
const norm = s => DOC.plain(s).replace(/½/g, ' 1 2 ').replace(/¼/g, ' 1 4 ').replace(/¾/g, ' 3 4 ').replace(/[^α-ωa-z0-9 ]/g, ' ').replace(/μπυρ/g, 'μπιρ').replace(/τηγανιτ/g, 'τηγανητ').replace(/\s+/g, ' ').trim();
// only the ending goes, so that καλαμάρι (squid) and καλαμάκι (a skewer of meat) stay apart
const stem = s => norm(s).split(' ').filter(x => x && !/^(σπιτικ|φρεσκ|παραδοσιακ|μεριδ|ντοπι|μας$|το$|του$|της$|τα$|η$|ο$|με$|και$|στο$|στη$|στα$|ψιλοκομμεν)/.test(x)).map(x => x.length > 5 ? x.replace(/(?:ι?[αε][σς]?|ι?ου[σς]?|ιων|ων|[ηοι][σς]?)$/, '') : x).sort().join(' ');
let exact, near, sect, heads;
// the line for a Greek name, or undefined. Never a guess from only part of the name, so «Σαλάτα με μουσακά» is not moussaka; and endings are ignored only
// where that leaves one dish, because τσιπούρα is a fish and τσίπουρο is not
const find = (s, section) => {
  if (!exact) { const ends = l => { const m = new Map(); for (const d of l) { const b = stem(d.el); if (b) m.set(b, m.has(b) && m.get(b)?.en !== d.en ? null : d); } return m; };
    heads = new Map(groups[0].i.map(d => [norm(d.el), d])); exact = new Map(); for (const d of [...groups.slice(1), groups[0]].flatMap(g => g.i)) { const a = norm(d.el); if (!exact.has(a)) exact.set(a, d); } near = ends(groups.slice(1).flatMap(g => g.i)); near.delete(stem('Χωριάτικη')); // «Χωριάτικο» is bread, not the salad
    sect = ends(groups[0].i); }
  const n = norm(s), b = stem(s); return (section && heads.get(n)) || exact.get(n) || (Object.hasOwn(ALSO, n) ? exact.get(norm(ALSO[n])) : undefined) || ((section && sect.get(b)) || near.get(b) || undefined);
};

// a name typed all in capitals, in small letters; the accents come from the list, for the words it has
let words;
const MORE = 'μπιφτέκια σουβλάκια κεφτέδες πατάτα ντομάτα αγγούρι κρεμμύδι μανιτάρι μελιτζάνα πιπεριά κολοκύθι τυρί τυριά φέτα γραβιέρα κεφαλοτύρι μοσχάρι χοιρινό κοτόπουλο αρνάκι κατσικάκι σάλτσα λεμόνι ρίγανη σκόρδο σπανάκι ψάρι θαλασσινά γαρίδα χταπόδι σχάρα σχάρας φούρνο φούρνου κάρβουνα σπέσιαλ σπεσιαλιτέ ημέρας μερίδα ποικιλία κρύα ζεστά καφές καφέδες μπύρα κρασί λευκό κόκκινο ροζέ ποτήρι μπουκάλι κιλό λίτρο άτομα παγωτό σοκολάτα βανίλια καρύδι μέλι γιαούρτι γλουτένη χωρίς από';
const calm = x => {
  const bare = x.replace(/(\d\s?)(?:lt|ml|cl)\b/g, '$1'); if (bare !== bare.toUpperCase() || x === x.toLowerCase() || x.length < 4) return x;
  if (!words) { words = new Map(); for (const d of groups.flatMap(g => [g, ...g.i])) d.el.split(/[^Α-Ωα-ωΆ-ώΐΰ]+/).forEach((w, i) => { const k = norm(w); if (k && !words.has(k)) words.set(k, i ? w : w.toLowerCase()); }); MORE.split(' ').forEach(w => { if (!words.has(norm(w))) words.set(norm(w), w); }); }
  const t = x.toLowerCase().replace(/[α-ωά-ώΐΰ]+/g, w => words.get(norm(w)) ?? w.replace(/σ$/, 'ς')); return t[0].toUpperCase() + t.slice(1);
};

// a menu as people already have it, in a message or a Word file: the price ends the line, a line without one is a section or describes the dish above it.
// A size or a weight before a price («μικρό 3 μεγάλο 5») makes one dish for each
const SIZE = [[/^μικρ(?:[όήο]ς?|[έε]ς|[άα])$/i, 'small', 'klein', 'petit format'], [/^μεγάλ(?:[οηό]ς?|ες|α)$/i, 'large', 'groß', 'grand format'], [/^μεσαί(?:[οα]ς?|ες)$/i, 'medium', 'mittel', 'format moyen'], [/^(?:(?:το|ένα|1)\s+)?κιλ[όο]$/i, '1 kg', '1 kg', '1 kg'], [/^μισ[όο]\s?κιλ[όο]$/i, '½ kg', '½ kg', '½ kg'], [/^τέταρτο(?:\s?κιλ[όο])?$/i, '¼ kg', '¼ kg', '¼ kg'], [/^τέταρτο\s?λίτρο$/i, '¼ l', '¼ l', '¼ l'], [/^(?:μισ[όοήη]|½)$/i, '½', '½', '½'], [/^¼$/, '¼', '¼', '¼'], [/^3\/4\s?κιλ[όο]$/i, '¾ kg', '¾ kg', '¾ kg'], [/^3\/4\s?λίτρο$/i, '¾ l', '¾ l', '¾ l'], [/^3\/4$/, '¾', '¾', '¾'], [/^ατομικ(?:[όήο]ς?|[έε]ς|[άα])$/i, 'individual', 'Einzelportion', 'format individuel'], [/^οικογενειακ(?:[όήο]ς?|[έε]ς|[άα])$/i, 'family size', 'Familiengröße', 'format familial'], [/^ολόκληρ[οηα]$/i, 'whole', 'ganz', 'entier'], [/^(?:(?:ένα|1)\s+)?λίτρο$/i, '1 l', '1 l', '1 l'], [/^μισ[όο]\s?λίτρο$/i, '½ l', '½ l', '½ l'], [/^καράφα$/i, 'carafe', 'Karaffe', 'carafe'], [/^καραφάκι$/i, 'small carafe', 'kleine Karaffe', 'petite carafe'], [/^ποτήρι$/i, 'glass', 'Glas', 'verre'], [/^(?:μπουκάλι|φιάλη)$/i, 'bottle', 'Flasche', 'bouteille'], [/^μερίδα$/i, 'portion', 'Portion', 'portion'], [/^μον[όήο]ς?$/i, 'single', 'einfach', 'simple'], [/^διπλ[όήο]ς?$/i, 'double', 'doppelt', 'double'], [/^τεμ(?:άχιο|\.)?$/i, 'per piece', 'pro Stück', 'la pièce']];
const N = '\\d{1,3}(?:[.,]\\d{1,2})?', EUR = '(?:€|ευρ[ώω]|eur)', GAP = '[\\s.…·:\\-–—_|]';
const ROW = new RegExp(`^(.*?[^\\s.…·:\\-–—_|])(${GAP}+)\\(?(?:€\\s*)?(${N})(?:[.,][-–—]+)?\\s*${EUR}?\\)?\\*{0,2}\\s*(\\/?\\s*\\(?\\s*(?:(?:το|ανά|/)\\s*)?(?:κιλ[όο]|kg|κ\\.|άτομο|μερίδα|τεμάχιο|τεμ\\.?)\\)?)?$`, 'i');
const INNER = new RegExp(`^(.*?)${GAP}*(?:€\\s*(${N})|(${N})\\s*${EUR}|(\\d{1,3}[.,]\\d{2}))(?=[\\s/|,+]|$)[\\s/|,+]*(.*)$`, 'i');
const ALONE = new RegExp(`^(?:€\\s*${N}|${N}\\s*${EUR}|\\d{1,3}[.,]\\d{1,2})\\*?$`, 'i'), num = v => +v.replace(',', '.');
// «Νερό 1,5lt», «Αστακομακαρονάδα (για 2 άτομα)»: the quantity goes along with the translation
const QTY = /^(.*\S)\s+\(?(\d[\d.,]*)\s?(ml|lt|l|λτ|cl|kg|gr|g|γρ|τεμ(?:άχια)?|τμχ)\.?\)?$/i, FOR = /^(.*?\S)\s+\(?(?:για )?(\d) (?:άτομ[αο]|ατόμ(?:ων|ου))\)?$/i;
// «Ομελέτα με σπανάκι και φέτα»: a known dish with known things in it. In brackets where «mit» and «avec» would change the words after them
const along = el => { const w = el.match(/^(.*?\S)\s+με\s+(.+)$/i), x = el.match(/^[εέ]ξτρα\s+(.+)$/i), base = w && find(w[1]), m = base ? made(w[2]) : x && made(x[1]); let n = base; if (!m || / with /.test(n?.en.replace(/\(.*\)/, ''))) return; // «stuffed with rice with rice»
  // «Λουκουμάδες με μέλι»: what the name already explains is not said twice
  const twice = n && /\(/.test(n.en) && m.en.split(/, | and /).some(y => n.en.toLowerCase().includes(y.toLowerCase())); if (twice) for (const l of ['en', 'de', 'fr']) n = { ...n, [l]: n[l].replace(/\s*\(.*\)$/, '') };
  return { el, ...Object.fromEntries(['en', 'de', 'fr'].map(l => [l, x ? `${{ en: 'Extra', de: 'Extra', fr: 'Supplément' }[l]} ${m[l]}` : l === 'en' ? `${n.en} with ${m.en}` : /\)$/.test(n[l]) ? `${n[l]}, ${m[l]}` : `${n[l]} (${m[l]})`])) }; };
const look = (el, section) => { const d = find(el, section); if (d) return d; const q = el.match(QTY), f = !q && el.match(FOR), b = (q || f) && find((q || f)[1]);
  // «Χωριάτικη (7)», «Φάβα (vegan)», «Τσιπούρα (400-600γρ)», «Καλαμαράκια κτψ», «Ξινόμαυρο 2019»: the mark goes along as it is. The numbers are not ticked as allergens: every menu counts them its own way
  if (!b) { const k = el.match(/^(.*\S)\s+(?:([(\[](?:[\d\s.,\-–]+(?:γρ\.?|gr?|kg|ml|lt)?|v|vg|gf|vegan|vegetarian)[)\]]|(?:19|20)\d\d|\(?\d\d?[:.]\d\d\s*[-–]\s*\d\d?[:.]\d\d\)?)|\(?(κτψ|κατ|κατεψ|κατεψυγμέν(?:ο|α|η|ες|ος|οι))\.?\)?)$/i), n = k && find(k[1], section);
    if (n) return { el, ...Object.fromEntries([['en', 'frozen'], ['de', 'tiefgekühlt'], ['fr', 'surgelé']].map(([l, f]) => [l, `${n[l]} ${k[2]?.replace(/γρ\.?/i, 'g') ?? `(${f})`}`])) }; }
  // «Ούζο καραφάκι»: the dish and its size
  if (!b) { const z = el.replace(/(?:½|1\/2)\s?(?=κιλ[όο]|λίτρο)/i, 'μισό ').replace(/(?:¼|1\/4)\s?(?=κιλ[όο]|λίτρο)/i, 'τέταρτο ').match(/^(.*?\S)\s+\(?((?:τέταρτο|μισ[όο]|ένα|3\/4|1)\s?(?:κιλ[όο]|λίτρο)|\d{1,3}\s[α-ωά-ώ]+\.?|[^\s()]+)\)?$/i), of = z && (SIZE.find(x => x[0].test(z[2])) || counted(z[2])), n = of && find(z[1]); if (!n) return section ? undefined : along(el) || piled(el); return { el, en: `${n.en} (${of[1]})`, de: `${n.de} (${of[2]})`, fr: `${n.fr} (${of[3]})` }; }
  const u = q && ({ lt: 'l', λτ: 'l', gr: 'g', γρ: 'g' }[q[3].toLowerCase()] ?? q[3]), t = l => (f ? ` (${{ en: 'for', de: 'für', fr: 'pour' }[l]} ${f[2]}${l === 'de' ? (f[2] === '1' ? ' Person' : ' Personen') : ''})` : /^τ[εμ]/i.test(u) ? ` (${counted(q[2] + ' τεμ')?.[{ en: 1, de: 2, fr: 3 }[l]] ?? `${l === 'en' ? q[2].replace(/\.(?=\d{3})/, ',') : q[2]} ${{ en: 'pieces', de: 'Stück', fr: 'pièces' }[l]}`})` : ` ${l === 'en' ? q[2].replace(',', '.') : q[2].replace('.', ',')} ${u}`);
  return { el, en: b.en + t('en'), de: b.de + t('de'), fr: b.fr + t('fr') }; };
// «2 μπάλες», «6 τεμάχια», «4 άτομα»: a number of something is a size too
const COUNTED = [[/^(?:μπάλ(?:α|ες)|μπ\.?)$/i, 'scoop', 'scoops', 'Kugel', 'Kugeln', 'boule', 'boules'], [/^(?:τεμ\.?|τμχ\.?|τεμάχι(?:ο|α)|κομμάτια?)$/i, 'piece', 'pieces', 'Stück', 'Stück', 'pièce', 'pièces'], [/^μερίδ(?:α|ες)$/i, 'portion', 'portions', 'Portion', 'Portionen', 'portion', 'portions'], [/^(?:άτομ(?:ο|α)|ατόμ(?:ου|ων))$/i, 'person', 'people', 'Person', 'Personen', 'personne', 'personnes']];
const counted = x => { const m = x.match(/^(\d{1,3}(?:[.,]\d{1,2})?)\s(\S+)$/), c = m && COUNTED.find(z => z[0].test(m[2])), n = +m?.[1] === 1 ? 0 : 1; return c ? [0, `${m[1].replace(',', '.')} ${c[1 + n]}`, `${m[1]} ${c[3 + n]}`, `${m[1]} ${c[5 + n]}`] : null; };
const HOW = '(?:μπάλ(?:α|ες)|μπ\\.?|τεμάχι(?:ο|α)|τεμ\\.?|τμχ\\.?|κομμάτια?|μερίδ(?:α|ες)|άτομ(?:ο|α)|ατόμ(?:ου|ων))', TAIL = new RegExp(`^(.*?\\S)\\s+\\(?((?:τέταρτο|μισ[όο]|ένα|3/4|1)\\s?(?:κιλ[όο]|λίτρο)|\\d{1,3}\\s${HOW}|\\S+?)\\)?$`, 'i');
const ML = /^\d[\d.,]*(?:ml|lt?|λτ|cl|kg|gr?|γρ\.?)$|^\d\/\d$/i, isSize = x => SIZE.some(z => z[0].test(x)) || ML.test(x) || !!counted(x);
const named = (el, size, section) => { const base = look(el, section), o = size ? `${el} (${size})` : el, z = size && (SIZE.find(x => x[0].test(size)) || counted(size) || [0, ...Array(3).fill(size.replace(/lt|λτ/i, 'l').replace(/γρ\.?|gr/i, 'g'))]); return base ? { ...base, el: o, ...(z && Object.fromEntries(['en', 'de', 'fr'].map((l, i) => [l, `${base[l]} (${l === 'en' ? z[i + 1].replace(/(\d),(\d)/, '$1.$2') : z[i + 1]})`]))) } : { el: o }; };
// words after the price describe the dish: «Καλαμάρι 12€ (κατεψυγμένο)»
const AFTER = new RegExp(`^(.*[^\\d.,](?:${N}\\s*${EUR}|\\d{1,3}[.,]\\d{2}))[\\s,]*(\\(.+\\)|[^\\d€()]{2,}(?:\\(.+\\))?)$`, 'i');
// «Γαρίδες 14€ (6 τεμ.)»: how many or for how many, not what one costs
const COUNT = new RegExp(`^(.*(?:${N}\\s*${EUR}|\\d[.,]\\d\\d))[\\s,/\\-–]*\\(?(\\d+\\s*(?:τεμ|τμχ|κιλ|άτομ)[^()\\d]*)\\)?$`, 'i');
const quiet = x => { const t = calm(x); return t === x ? x : t[0].toLowerCase() + t.slice(1); };
const priced = line => {
  let l = line.replace(/^(?:\d{1,2}[.)]\s+|[•*·\-–+]\s*)/, '').replace(/(\d)\s+(ml|lt|cl|λτ|kg|γρ\.?|gr)(?![a-zα-ωά-ώ])/gi, '$1$2');
  const many = l.match(COUNT); if (many) { const out = priced(many[1]); if (out) { const d = out.at(-1).d; d.el = [d.el, many[2].trim()].filter(Boolean).join('. '); return out; } }
  let m = l.match(ROW), said = '', weighed;
  if (!m) { const a = l.match(AFTER), one = a?.[1].match(ROW); if (one && !INNER.test(one[1])) { m = one; const w = a[2].trim().replace(/^\((.*)\)$/, '$1'); weighed = w.match(/^(?:το\s+|ανά\s+|\/\s*)?(?:κιλ[όο]|kg)(?![α-ωά-ώ])[\s,.;:]*(.*)$/i); said = (weighed ? weighed[1] : w).trim().replace(/^\((.*)\)$/, '$1'); } }
  if (!m || !/[a-zα-ωά-ώ]/i.test(m[1]) || (/\d$/.test(m[1]) && !/\s/.test(m[2]))) return null;
  const parts = [], unit = (m[4] || '').toLowerCase(), byKilo = !!weighed || /κιλ|kg|κ\./.test(unit); let name = m[1], x;
  while ((x = name.match(INNER))) { parts.push([x[1].trim(), num(x[2] || x[3] || x[4])]); name = x[5].trim(); }
  parts.push([name.replace(/[\s,]+$/, ''), num(m[3])]);
  // «Μύδια (αχνιστά) 8€ (σαγανάκι) 9€»: brackets with a price each are kinds of the one dish before them
  const kind = /^(.*?)\s*\(([^()]*[^()\s])\)$/, kinds = parts.slice(1).some(([n]) => kind.exec(n)?.[1] === '');
  const out = []; let base = '';
  for (let [k, [n, p]] of parts.entries()) {
    const sort = kinds && n.match(kind); if (sort && (k ? !sort[1] : sort[1])) { if (!k) base = calm(sort[1]); const as = isSize(sort[2]), last0 = k === parts.length - 1; out.push({ n: as ? named(base, sort[2].toLowerCase()) : named(`${base} (${quiet(sort[2])})`), d: {}, p, kg: byKilo && last0, al: [] }); continue; }
    if (k) n = n.replace(/^[\s(\-–—/,+]+/, '');
    const last = k === parts.length - 1;
    if (!n && out.length) { const d = out.at(-1).d; d.el = `${d.el ? d.el + ' ' : ''}ή ${(p % 1 ? p.toFixed(2) : String(p)).replace('.', ',')} €${last && byKilo ? ' το κιλό' : ''}`; continue; }
    let size = isSize(n) && base ? n : ''; const w = !size && parts.length > 1 && n.match(TAIL);
    if (w && isSize(w[2])) { base = calm(w[1]); size = w[2]; } else if (!size) base = calm(n);
    // «Καρμπονάρα (κρέμα, μπέικον)»: what is in it goes under the name
    const inside = !look(base) && base.match(/^(.{3,}?)\s*\(([^()]*,[^()]*)\)$/); if (inside) base = inside[1];
    const kilo = !size && base.match(/^(.*\S)\s*(?:\((?:το\s+|ανά\s+)?κιλ[όο]\)|ανά\s+κιλ[όο])$/i);
    out.push({ n: named(kilo ? calm(kilo[1]) : base, size.toLowerCase()), d: inside ? { el: inside[2].trim() } : {}, p, kg: !!kilo || (last && byKilo), al: [] });
  }
  if (said) out.at(-1).d.el = [out.at(-1).d.el, quiet(said)].filter(Boolean).join('. ');
  if (/άτομο|τεμ/.test(unit)) out.at(-1).d.el = /άτομο/.test(unit) ? 'το άτομο' : 'το τεμάχιο';
  return out.every(x => x.n.el) ? out : null;
};
const SZ = '(?:μικρ(?:[όήο]ς?|[έε]ς|[άα])|μεγάλ(?:[οηό]ς?|ες|α)|μεσαί(?:[οα]ς?|ες)|οικογενειακ(?:[όήο]ς?|[έε]ς|[άα])|μικ\\.?|μεγ\\.?|κιλ[όο]|μισ[όο]\\s?κιλ[όο]|(?:ένα\\s|μισ[όο]\\s?)?λίτρο|καράφα|καραφάκι|τέταρτο|ποτήρι|μπουκάλι|φιάλη|μερίδα|μον[όήο]ς?|διπλ[όήο]ς?|ατομικ(?:[όήο]ς?|[έε]ς|[άα])|μισ[όοή]|ολόκληρ[οηα]|τεμ(?:άχιο|\\.)?)', PRICE = new RegExp(`^(?:€\\s*)?(${N})\\s*${EUR}?$`, 'i');
const FIRST = new RegExp(`^(€\\s*${N}|${N}\\s*${EUR}|\\d{1,3}[.,]\\d{2})[\\s:.\\-–—]*([Α-ΩΆ-ΏA-Z].*)$`, 'i'), EACH = new RegExp(`(^|\\s)(${SZ})\\s+(${N})(?=\\s*(?:[/|]|,(?!\\d)|$|\\s${SZ}\\s))`, 'gi');
const ONE = new RegExp(`(\\S\\s+)(${N})(?=\\s*[/,|]\\s*${SZ}\\s+${N})`, 'i');
// what stands at the foot of a printed menu and is no dish: the network and its password, the phone, the lines the law asks for
const LAST = /^(?:αλλεργιογ[α-ωά-ώ]*\s*:?\s*1\s?[.=:)–-]|καλή (?:σας )?όρεξη|(?:καλησπέρα|καλημέρα|καλησπερα|καλημερα|γεια σ|ευχαριστ[ώω](?![α-ωά-ώ]))|[(*)\s:=]*(?:τα\s+)?κατεψυγμέν(?:ο|α)(?:\s+προϊόν(?:τα)?)?\.?$|wi-?fi|password|τηλ[.:έ\s]|κιν[.:]|(?:οι |στις )?τιμές |αγορανομικ|υπεύθυνος|ο καταναλωτής|καλή όρεξη|(?:σας )?ευχαριστούμε|το κατάστημα (?:διαθέτει|υποχρεούται)|the consumer|οδός |ακτή |λεωφ[.ό]|πλατεία |διεύθυνση|delivery|instagram|facebook|www\.)|^(?=(?:\D*\d){10})[\d\s+()/\-]+$/i;
// the same without accents, for menus in capitals
// «*κατεψυγμένο» at the foot says what the asterisk beside a dish means: it is no dish
const LEGEND = /^\s*\(?\*+\)?\s*[:=]?\s*(?:τα\s+)?κατεψ[α-ω]*(?:\s+(?:προιον(?:τα)?|ειδ(?:η|ος)|πιατ(?:α|ο)|υλικ(?:α|ο)))?(?:\s*[\/(,–-]\s*frozen(?: [a-z]+)?)?[\s.)]*$|^(?=.*(?:αστερισκ|προιοντ\S*\s+με\s+\*))(?=.*κατεψ)\D*$/;
const bareOf = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), FOOTS = new RegExp(bareOf(LAST.source), 'i'), foot = l => FOOTS.test(bareOf(l));
// tables with a column for each size, a price written first, sizes with bare numbers: all become the line that priced() reads
const TRAIL = new RegExp(`(${N})\\s*${EUR}\\s*\\(?(?:η |το |ανά )?(${SZ})\\)?(?=\\s*(?:[/,|+\\-–]|$))`, 'gi');
const V = '(0[.,](?:1|2|20|25|3|33|330|4|40|5|50|500|7|70|75|750|187|375))', LT = '\\s*(?:lt?|λτ)?\\.?', EU = '(\\d{1,3}(?:[.,]\\d{1,2})?)\\s*€?', BOTTLE = new RegExp(`\\s${V}${LT}(?=\\s+${EU}\\s*$)`, 'i'), BOTH = new RegExp(`\\s${V}${LT}\\s*/\\s*${V}${LT}\\s+${EU}\\s*/\\s*${EU}\\s*$`, 'i');
// no lookbehind in this file: an iPhone before iOS 16.4 would then read none of it
// a menu copied from a post has pictures and arrows between the words, and one from a photo has Latin letters inside Greek ones
const PICS = /\s*(?:\d\ufe0f?\u20e3|[\p{Extended_Pictographic}\u{1f1e6}-\u{1f1ff}\u{1f3fb}-\u{1f3ff}\ufe0f\u200d\u2190-\u21ff\u25a0-\u27ff\u2b00-\u2bff])+[^\S\t]*/gu, LATIN = 'ABEZHIKMNOPTYXaoikpvxu', GREEK = 'ΑΒΕΖΗΙΚΜΝΟΡΤΥΧαοικρνχυ';
const oneScript = w => { if (!/[α-ωά-ώ]/i.test(w) || !/[a-z]/i.test(w)) return w; const x = w.replace(/[a-z]/gi, c => GREEK[LATIN.indexOf(c)] ?? c); return /[a-z]/i.test(x) ? w : x; };
const SIZED = /(?:^|\s)(?:μπουκ[άα]λι|φι[άα]λη|ποτ[ήη]ρι|καρ[άα]φα|καραφ[άα]κι|λίτρο|μερίδα)\s*$/i, HEAD = new RegExp(`^(.*?[^\\s(:\\-–])[\\s(:\\-–]+(${SZ}(?:[\\s/,|·-]+${SZ})+)\\)?:?$`, 'i'), headed = x => groups[0].i.some(d => norm(d.el) === norm(x));
// a line that opens a section, or a list of drinks («Ούζο, τσίπουρο»), even when only a word of it is in the list
const opens = l => headed(l) || (/^[a-zα-ωά-ώ]/.test(l) ? /^(?:ζεστ|κρύ|κρυ|λευκ|κόκκιν|κοκκιν)\S*\s\S+$/.test(l) && headed(l.split(/\s/)[1]) : (!/(?:^|\s)με\s/i.test(l) && l.split(/[\s,]+/).length < 5 && l.split(/[\s,]+/).some(headed)) || (/,/.test(l) && l.split(',').every(x => !made(x)) && !!find(l.split(',')[0])));
// two bare prices under a name are read as such once the menu has begun: at its top they may be a date, a season or the hours
const begun = (lines, at) => !/\d/.test(lines[at - 1] || '') && lines.slice(0, at - 1).some(l => headed(l.replace(/:\s*$/, '')) || /[a-zα-ωά-ώ].*\d\s*€?\s*$/i.test(l));
// n prices at the end of a line, each higher than the one before: «500 5» is a bottle and its price, «3 1» a price and a code
const prices = (l, n) => { const m = l.match(new RegExp(`^(.*[a-zα-ωά-ώ)*])[\\s.…]+((?:${N}(?:\\s*€)?[\\s/|–-]+){${n - 1}}${N}(?:\\s*€)?)$`, 'i')), v = m && m[2].match(new RegExp(N, 'g')); return v && num(v[0]) < 100 && v.every((x, i) => !i || num(x) > num(v[i - 1])) ? [m[1], v] : null; };
const OPENS = /ανοιχτ|κλειστ|ωραρι|ωρες|καθε μερα|καθημεριν|δευτερ|σαββατ|κυριακ/;
const tidy = s => { let cols = []; const lines = s.split('\n'), numbered = lines.filter(l => /^\s*[1-9]\d?\.\d{1,2}\.?\s+[Α-ΩΆ-ΏA-Z]/.test(l)).length > 1; const under = (at, n) => { const next = lines.slice(at + 1).filter(x => x.trim()), l = next[/^(?:λευκ|κοκκιν|ερυθρ|ροζε|αφρωδ)/.test(norm(next[0] || '')) && !/\d/.test(next[0]) ? 1 : 0]; return !!prices((l || '').trim(), n); }, dishy = l => { const k = norm((l || '').replace(/\s*\([^)]*\)\s*$/, '')); return groups.some((x, i) => i && x.i.some(d => norm(d.el) === k)); }; return lines.map((was, at) => {
  // «1) ΟΡΕΚΤΙΚΑ», «1.1 Τζατζίκι», and the old price in «10€ (από 12€)»
  was = was.replace(/^\s*\d{1,2}[.)](?:\s+(?=[Α-ΩΆ-ΏA-Z])|(?=[Α-ΩΆ-Ώ]|(?!Up\b)[A-Z][a-z]))/, '').replace(numbered ? /^\s*[1-9]\d?\.\d{1,2}\.?\s+(?=[Α-ΩΆ-ΏA-Z])/ : /^$/, '').replace(/(€.*?)\s*\((?:από|αρχικ[ήη]|ήταν)\s+€?\s*\d{1,3}(?:[.,]\d{1,2})?\s*€?\)\s*$/i, '$1');
  // *bold* as messages write it, «Φέτα -> 5€», «Φέτα5€», 4'50, and the «από 4,50 €» of the delivery apps
  const line = was.replace(PICS, ' ').replace(/^\s*#+\s+|\*{2,}|__/g, '').replace(/^(\s*(?:[-•]\s*)?)\*([^*]+)\*/, '$1$2').replace(/\s*(?:[=\-–—]*>|=+)\s*(?=€?\s*\d)/, ' ').replace(/([α-ωά-ώa-z)]{2})(\d{1,3}(?:[.,]\d{1,2})?\s*€\s*)$/i, '$1 $2').replace(/(\d)['’](\d\d)(?=\s*(?:€|$))/g, '$1,$2').replace(/(^|\s)από\s+(?=€?\s*\d{1,3}(?:[.,]\d{1,2})?\s*€?\s*$)/i, '$1').replace(/[\p{L}\u0301]+/gu, oneScript).replace(/(μισ[όο]|τέταρτο)?\s(?:το |ανά |ένα |1 )?κιλ[όο]\s+(\d{1,3}(?:[.,]\d{1,2})?)\s*€?\s*$/i, (m, half, p, at, all) => (half || /\d\s*€|\d[.,]\d|[\d½¼]\s*$/.test(all.slice(0, at)) ? m : ` ${p}€ το κιλό`));
  // «10, 00€», as a photo turned to text often has it. Only with the cents prices end in: «6, 12€» is six pieces for twelve
  const both = line.match(/^\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*€?\s*\/\s*(\d{1,3}(?:[.,]\d{1,2})?)\s*€?\s*$/); if (both && num(both[1]) < num(both[2]) && !/^[13]\/[248]$/.test(line.trim()) && (/€/.test(line) || dishy(lines[at - 1]) || (!OPENS.test(DOC.plain(lines[at - 1] || '')) && (begun(lines, at) ? num(both[2]) > 12 || /\s\/\s|[.,]\d/.test(line) : /\d,\d+\s*\/\s*\d+,\d/.test(line) && !!lines[at - 1]?.trim())))) return `${both[1]}€ ${both[2]}€`;
  let raw = line.replace(/\s\+\s?(?=(?:€\s?\d{1,3}|\d{1,3}[.,]\d{1,2}\s*€?|\d{1,3}\s*€)\s*$)/, ' ').replace(/(^|\D)(\d{1,2})\s*([.,])\s*(00|20|50|80|90)(?=\s*(?:€|ευρ|$))/gi, '$1$2$3$4')
    // «2,00/2,80» is two prices, and in a photo's text a zero is often the letter O
    .replace(/(\d[.,])([\dOoΟο]{1,2})(?=\s*(?:€|\/|$))/g, (_, a, z) => a + z.replace(/\D/g, '0')).replace(/(\d+[.,]\d{1,2}\s*€?)([\/\-–])(?=€?\d{1,3}[.,]\d)/g, (m, a, b, at, all) => (a[0] === '0' || /[.,]/.test(all[at - 1] || '') ? m : `${a} ${b} `));
  // «Espresso 2 / 2,5» is two prices, «Κοτόπουλο 1/2» is half of one
  raw = raw.replace(/([α-ωά-ώa-z)]\s+)(\d{1,2}(?:[.,]\d)?)\s*€?\s*\/\s*(\d{1,2}(?:[.,]\d)?)\s*€?\s*$/i, (m, n, a, b) => (/^[13]$/.test(a) && /^[248]$/.test(b) ? m : `${n}${a}€ / ${b}€`));
  // «Μύθος 0,33 3,50» and «Άλφα 0,33/0,50 3,00/4,00»: the size of the bottle and then its price
  raw = raw.replace(BOTH, ' $1lt $3€ / $2lt $4€').replace(BOTTLE, ' $1lt');
  // «14€ η μερίδα / 38€ το κιλό»: the size before its price, as everywhere else
  if ((raw.match(TRAIL) || []).length > 1) raw = raw.replace(TRAIL, '$2 $1€');
  const c = raw.replace(/\u00a0/g, ' ').trim().split(/\s*\t\s*|\s{3,}/).filter(Boolean), rest = c.slice(1), size = x => SIZE.some(z => z[0].test(x));
  if (c.length > 2 && c.slice(2).every(x => PRICE.test(x)) && pair(`${c[0]} / ${c[1]}`)) return `${c[0]} / ${c[1]} ${c.slice(2).map(x => x.match(PRICE)[1] + '€').join(' / ')}`;
  if (rest.length > 1 && rest.every(size)) { cols = rest; return c[0]; }
  // «Πίτσες (μικρή / μεγάλη)» over «Μαργαρίτα 8 / 11»: the sizes are said once, in the heading
  if (c.length === 1) { const h = !/\d/.test(c[0]) && c[0].length < 80 && c[0].match(HEAD), of = h && h[2].replace(/(τέταρτο|μισ[όο]|ένα)\s+(?=κιλ|λίτρ)/gi, '$1_').split(/[\s/,|·-]+/).filter(Boolean).map(x => x.replace('_', ' ')); if (h && of.length > 1 && of.length < 6 && of.every(size) && under(at, of.length)) { cols = of; cols.said = true; return h[1]; }
    const q = cols.said && prices(c[0], cols.length); if (q) return `${q[0]} ${q[1].map((v, i) => `${cols[i]} ${v}€`).join(' / ')}`;
    // what a dish has in it keeps the sizes for the next one; the name of another section does not
    if (cols.said && (/^(?:\(|(?:Με|Σε|Από|Και) )/.test(c[0]) || (lines.some(l => /^\s*[Α-ΩΆ-ΏA-Z]/.test(l)) ? !opens(c[0]) && /^[a-zα-ωά-ώ]|,/.test(c[0]) : made(c[0])))) return c[0]; }
  if (rest.length > 1 && rest.every(x => PRICE.test(x) || /^[-–—]$/.test(x))) { const p = rest.map((x, i) => [x.match(PRICE)?.[1], cols.length === rest.length ? cols[i] + ' ' : '']).filter(x => x[0]); return p.length ? `${c[0]} ${p.map(([v, z]) => `${z}${v}€`).join(' / ')}` : c[0]; }
  if (c.length === 1 && !/\d/.test(c[0]) && !/^(?:λευκ|κοκκιν|ερυθρ|ροζε|αφρωδ)/.test(norm(c[0]))) cols = []; // the kinds of wine share the columns above them
  let l = raw.trim().replace(/^[•*·\-–]\s*|^\d{1,3}(?:\t|\s{2,})(?=\D)/, ''); const plainRow = l; const f = l.match(FIRST);
  if (f && /^[Α-ΩΆ-ΏA-Z]/.test(f[2]) && !/€|\d[.,]\d\d|\d$/.test(f[2])) return `${f[2]} ${f[1].replace(/[€\s]|ευρ[ώω]|eur/gi, '')}€`;
  if ((l.match(EACH) || []).length > 1) return l.replace(EACH, (_, a, z, p) => `${a}${z.replace(/^μικ\.?$/i, 'μικρό').replace(/^μεγ\.?$/i, 'μεγάλο')} ${p}€`);
  // «0,33 Άλφα 3,50»: the size of the bottle goes after the name
  const lt = l.match(/^(0[.,]\d{1,3})\s*(?:lt?|λτ)?\.?\s+([^\d\s€].*?)[\s.\-–]+(\d{1,3}(?:[.,]\d{1,2})?\s*€?)$/i); if (lt) return `${lt[2]} ${lt[1]}lt ${lt[3]}`;
  if (ONE.test(l)) return l.replace(ONE, '$1$2€');
  return plainRow; }).join('\n'); };
// «Τιμή» in words: the dish stays, without a price
const ASK = /^([Α-ΩΆ-ΏA-Z].*?)\s*(?:[:\-–—(|]|[.…]{2,}|\s{2,})\s*((?:ρωτ[ήη]στε|κατ[όο]πιν|τιμ[ήη] ημ[έε]ρας|αν[άα]λογα)[^()\d]*)\)?$/i;
// «Tzatziki / Τζατζίκι»: two names for one dish. Only where the foreign ones say what the list says, so that «Μπύρα - Heineken» stays whole
const pair = x => { const b = x.match(/^([^()]+?)\s*\(([^()]+)\)$/), p = b ? b.slice(1) : x.split(/\s+[-–—/|]\s+|\s*\|\s*/); if (p.length > 2 && p.every((y, i) => /[α-ωά-ώ]/i.test(y) === !i)) p.length = 2; if (p.length !== 2) return null; const gr = p.map(y => /[α-ωά-ώ]/i.test(y)), la = p.map(y => /[a-z]{3}/i.test(y)); return gr[0] !== gr[1] && la[+gr[0]] && !la[+gr[1]] ? [p[+gr[1]], p[+gr[0]]] : null; };
// the few words that stand beside a dish on every menu
const BESIDE = Object.fromEntries(`το άτομο|per person|pro Person|par personne
το τεμάχιο|each|pro Stück|la pièce
η μερίδα|per portion|pro Portion|la portion
κατεψυγμένο|frozen|tiefgekühlt|surgelé
κατεψυγμένα|frozen|tiefgekühlt|surgelés
κατόπιν παραγγελίας|to be ordered in advance|nur auf Vorbestellung|sur commande
ρωτήστε μας|please ask|bitte fragen|demandez-nous
ρωτήστε|please ask|bitte fragen|demandez-nous
τιμή ημέρας|market price|Tagespreis|prix du jour
ανάλογα με το βάρος|priced by weight|Preis nach Gewicht|prix au poids`.split('\n').map(l => { const [k, en, de, fr] = l.split('|'); return [k, { en, de, fr }]; }));
// what a dish is made of: only a list where every single word is known is translated, because a guest with an allergy reads it
const MADE = Object.fromEntries(`ντομάτα/ντοματα φρεσκια/φρεσκια ντοματα|tomato|Tomate|tomate
ντοματίνια|cherry tomatoes|Kirschtomaten|tomates cerises
λιαστή ντομάτα|sun-dried tomato|getrocknete Tomate|tomate séchée
σάλτσα ντομάτας/σαλτσα ντοματα|tomato sauce|Tomatensauce|sauce tomate
αγγούρι|cucumber|Gurke|concombre
κρεμμύδι|onion|Zwiebel|oignon
κόκκινο κρεμμύδι|red onion|rote Zwiebel|oignon rouge
φρέσκο κρεμμύδι/φρεσκο κρεμμυδακι/κρεμμυδακι|spring onion|Frühlingszwiebel|oignon nouveau
καραμελωμένα κρεμμύδια/καραμελωμενο κρεμμυδι|caramelised onions|karamellisierte Zwiebeln|oignons caramélisés
πιπεριά/πιπεριες/πρασινη πιπερια|peppers|Paprika|poivrons
πιπεριά Φλωρίνης/πιπεριες φλωρινης|roasted red pepper|geröstete rote Paprika|poivron rouge grillé
καυτερή πιπεριά/πιπερια καυτερη|hot pepper|scharfe Peperoni|piment
ελιές/ελια|olives|Oliven|olives
ελιές Καλαμών|Kalamata olives|Kalamata-Oliven|olives de Kalamata
κάπαρη|capers|Kapern|câpres
μαρούλι|lettuce|Kopfsalat|laitue
iceberg|iceberg lettuce|Eisbergsalat|laitue iceberg
ρόκα|rocket|Rucola|roquette
σπανάκι|spinach|Spinat|épinards
λάχανο|cabbage|Weißkohl|chou
καρότο|carrot|Karotte|carotte
καλαμπόκι|sweetcorn|Mais|maïs
μανιτάρια/φρεσκα μανιταρια|mushrooms|Champignons|champignons
μελιτζάνα/μελιτζανες|aubergine|Aubergine|aubergine
κολοκύθι/κολοκυθακι/κολοκυθακια|courgette|Zucchini|courgette
αβοκάντο|avocado|Avocado|avocat
σκόρδο|garlic|Knoblauch|ail
άνηθος/ανηθο|dill|Dill|aneth
μαϊντανός/μαιντανο|parsley|Petersilie|persil
δυόσμος/δυοσμο|mint|Minze|menthe
βασιλικός/βασιλικο/φρεσκος βασιλικος|basil|Basilikum|basilic
ρίγανη|oregano|Oregano|origan
ελαιόλαδο|olive oil|Olivenöl|huile d’olive
λεμόνι/χυμος λεμονι|lemon|Zitrone|citron
ξίδι βαλσάμικο/βαλσαμικο/μπαλσαμικο/κρεμα βαλσαμικου|balsamic vinegar|Balsamico|vinaigre balsamique
πατάτες|potatoes|Kartoffeln|pommes de terre
πατάτες τηγανητές/τηγανητες πατατες|chips (French fries)|Pommes frites|frites
ρύζι|rice|Reis|riz
πίτα|pita bread|Pitabrot|pain pita
παξιμάδι|rusk|Zwieback|biscotte
κριθαρένιο παξιμάδι/παξιμαδι κριθαρενιο|barley rusk|Gerstenzwieback|biscotte d’orge
κρουτόν|croutons|Croûtons|croûtons
φέτα/τριμμενη φετα|feta|Feta|feta
τυρί|cheese|Käse|fromage
γκούντα|gouda|Gouda|gouda
τσένταρ/cheddar|cheddar|Cheddar|cheddar
μοτσαρέλα|mozzarella|Mozzarella|mozzarella
παρμεζάνα/φλεικς παρμεζανας|parmesan|Parmesan|parmesan
γραβιέρα|graviera cheese|Graviera-Käse|fromage graviera
κεφαλοτύρι|kefalotyri cheese|Kefalotyri-Käse|fromage kefalotyri
μυζήθρα|mizithra cheese|Mizithra-Käse|fromage mizithra
ανθότυρο|anthotyro cheese|Anthotyro-Käse|fromage anthotyro
κατσικίσιο τυρί/τυρι κατσικισιο|goat’s cheese|Ziegenkäse|fromage de chèvre
κρέμα τυριού/τυρι κρεμα|cream cheese|Frischkäse|fromage frais
κρέμα γάλακτος|cream|Sahne|crème
βούτυρο|butter|Butter|beurre
γιαούρτι|yoghurt|Joghurt|yaourt
αυγό/αυγα|egg|Ei|œuf
αυγό τηγανητό/τηγανητο αυγο|fried egg|Spiegelei|œuf au plat
ζαμπόν|ham|Schinken|jambon
γαλοπούλα|turkey|Putenfleisch|dinde
καπνιστή γαλοπούλα/γαλοπουλα καπνιστη|smoked turkey|geräuchertes Putenfleisch|dinde fumée
μπέικον|bacon|Speck|bacon
λουκάνικο|sausage|Wurst|saucisse
κοτόπουλο/φιλετο κοτοπουλο|chicken|Hähnchen|poulet
ψητό κοτόπουλο/κοτοπουλο ψητο|grilled chicken|gegrilltes Hähnchen|poulet grillé
λευκό ρούμι/ασπρο ρουμι|white rum|weißer Rum|rhum blanc
μαύρο ρούμι|dark rum|brauner Rum|rhum brun
ρούμι|rum|Rum|rhum
τζιν|gin|Gin|gin
βότκα|vodka|Wodka|vodka
τεκίλα|tequila|Tequila|tequila
λάιμ/χυμος λαιμ|lime|Limette|citron vert
σόδα|soda water|Sodawasser|eau gazeuse
τόνικ|tonic water|Tonic Water|tonic
ζάχαρη|sugar|Zucker|sucre
πορτοκάλι/χυμος πορτοκαλι|orange|Orange|orange
prosecco/προσεκο|prosecco|Prosecco|prosecco
aperol|Aperol|Aperol|Aperol
campari|Campari|Campari|Campari
κόκκινο βερμούτ|red vermouth|roter Wermut|vermouth rouge
κιμάς/κιμα|minced meat|Hackfleisch|viande hachée
μπιφτέκι|minced meat patty|Hacksteak|steak haché
γαρίδες|prawns|Garnelen|crevettes
μύδια|mussels|Miesmuscheln|moules
τόνος/τονο|tuna|Thunfisch|thon
αντζούγιες|anchovies|Sardellen|anchois
καπνιστός σολομός/σολομος καπνιστος|smoked salmon|Räucherlachs|saumon fumé
σολομός/σολομο|salmon|Lachs|saumon
τζατζίκι|tzatziki|Tzatziki|tzatziki
μαγιονέζα|mayonnaise|Mayonnaise|mayonnaise
μουστάρδα|mustard|Senf|moutarde
κέτσαπ|ketchup|Ketchup|ketchup
σως|sauce|Sauce|sauce
πραλίνα/πραλινα φουντουκιου|chocolate hazelnut spread|Nuss-Nougat-Creme|pâte à tartiner au chocolat et aux noisettes
αυγό ποσέ/αυγο ποσε|poached egg|pochiertes Ei|œuf poché
προζυμένιο ψωμί/ψωμι με προζυμι|sourdough bread|Sauerteigbrot|pain au levain
κρασί|wine|Wein|vin
λευκό κρασί|white wine|Weißwein|vin blanc
κόκκινο κρασί|red wine|Rotwein|vin rouge
ούζο|ouzo|Ouzo|ouzo
σως γιαουρτιού|yoghurt sauce|Joghurtsauce|sauce au yaourt
σως μπάρμπεκιου/bbq/σως bbq|barbecue sauce|Barbecuesauce|sauce barbecue
μέλι|honey|Honig|miel
καρύδια/καρυδι|walnuts|Walnüsse|noix
αμύγδαλα/αμυγδαλο|almonds|Mandeln|amandes
κουκουνάρι|pine nuts|Pinienkerne|pignons de pin
φιστίκι Αιγίνης|pistachios|Pistazien|pistaches
σουσάμι|sesame|Sesam|sésame
κανέλα|cinnamon|Zimt|cannelle
σοκολάτα|chocolate|Schokolade|chocolat
μπανάνα|banana|Banane|banane
φράουλα/φραουλες|strawberries|Erdbeeren|fraises
μπισκότο|biscuit|Keks|biscuit
σαντιγί|whipped cream|Schlagsahne|chantilly
παγωτό|ice cream|Eis|glace
παγωτό βανίλια|vanilla ice cream|Vanilleeis|glace à la vanille`.split('\n').flatMap(l => { const [k, en, de, fr] = l.split('|'); return k.split('/').map(x => [DOC.plain(x), { en, de, fr }]); }));
const made = s => { const w = DOC.plain(s).replace(/^με\s+|\.$/g, '').split(/\s*(,|\sκαι\s|\s&\s)\s*/); if (w.some((x, i) => (i % 2 ? false : !Object.hasOwn(MADE, x.trim())))) return;
  const and = { en: ' and ', de: ' und ', fr: ' et ' }, big = /^[Α-ΩΆ-Ώ]/.test(s); return Object.fromEntries(Object.keys(and).map(l => { const t = w.map((x, i) => (i % 2 ? (x === ',' ? ', ' : and[l]) : MADE[x.trim()][l])).join(''); return [l, big ? t[0].toUpperCase() + t.slice(1) : t]; })); };
// words that mean something else beside another («τυρί κρέμα», «βούτυρο φιστίκι», «κολοκύθι πίτα»)
const MIXED = /^(?:πιτα|γαλα|κρεμα|βουτυρο|λουκανικο|κιμας?|σαλτσα|λαδι|ψωμι|παγωτο)$/;
// «Ζαμπόν τυρί μανιτάρια» in a creperie. «Φέτα καρπούζι» is a slice and no cheese, so a name that begins with it is left alone
const piled = el => { const w = DOC.plain(el).replace(/\s(?:και|με)\s|[,&+-]/g, ' ').split(/\s+/).filter(Boolean), out = []; if (['φετα', 'σως'].includes(w[0]) || w.at(-1) === 'φετα' || /(?:ζαμπον|μπεικον) γαλοπουλα/.test(w.join(' '))) return; while (w.length) { const n = [3, 2, 1].find(k => k <= w.length && Object.hasOwn(MADE, w.slice(0, k).join(' '))); if (!n || (n === 1 && MIXED.test(w[0]))) return; out.push(MADE[w.splice(0, n).join(' ')]); } if (out.length < 2) return; return { el, ...Object.fromEntries(['en', 'de', 'fr'].map(l => { const t = out.map(x => x[l]).join(', '); return [l, t[0].toUpperCase() + t.slice(1)]; })) }; };
const beside = s => { const k = s.trim().toLowerCase(), or = k.match(/^ή (\d+)(?:,(\d\d?))? €( το κιλό)?$/), of = k.match(/^(για )?(\d+) ?(τεμ|τμχ|άτομ|κιλ)[α-ωά-ώ]*\.?$/);
  if (or) { const p = `${or[1]}${or[2] ? ',' + or[2] : ''} €`; return { en: `or €${or[1]}${or[2] ? '.' + or[2].padEnd(2, '0') : ''}${or[3] ? ' per kilo' : ''}`, de: `oder ${p}${or[3] ? ' pro Kilo' : ''}`, fr: `ou ${p}${or[3] ? ' le kilo' : ''}` }; }
  if (of) { const n = of[2]; return of[3] === 'άτομ' ? { en: `for ${n}`, de: `für ${n} ${n === '1' ? 'Person' : 'Personen'}`, fr: `pour ${n}` } : of[3] === 'κιλ' ? { en: `${n} kg`, de: `${n} kg`, fr: `${n} kg` } : { en: `${n} ${n === '1' ? 'piece' : 'pieces'}`, de: `${n} Stück`, fr: `${n} ${n === '1' ? 'pièce' : 'pièces'}` }; }
  return Object.hasOwn(BESIDE, k) ? BESIDE[k] : made(s.trim()); };
const same = (el, en, section) => { const d = find(el, section)?.en.toLowerCase(); return !!d && en.toLowerCase().split(/[^a-z]+/).some(w => w.length > 3 && d.includes(w)); };
const twoNames = g => { const all = [...g.map(o => [o, pair(o.n.el), true]), ...g.flatMap(x => x.i).map(o => [o, pair(o.n.el), false])].filter(x => x[1]).map(([o, [el, en], sec]) => [o, el, en, sec, same(el, en, sec)]);
  // where the list does not know the dish, the Greek name keeps both halves: the other may be a brand
  const many = all.filter(x => x[4]).length > 1; for (const [o, el, en, sec, sure] of all) if (many || (sec && sure)) o.n = sure ? { ...named(calm(el), '', sec), en: en[0].toUpperCase() + en.slice(1) } : { ...o.n, en }; return g; };
const ALL = new RegExp(`^(.*\\S)\\s*[(\\-–:]\\s*(?:όλα|όλες|όλοι)\\s+(?:από\\s+|στα\\s+)?(${N})\\s*${EUR}?\\)?$`, 'i');
// a table from Excel, Word or a file with semicolons: its heading goes, a column with the category becomes sections, a column with what is in the dish goes under its name
const sheet = s => { let l = s.replace(/\r/g, '').split('\n'); const most = re => l.filter(x => re.test(x)).length > 1, cell = x => x.trim().replace(/^"(.*)"$/, '$1').trim();
  if (most(/^\s*\|.*\|\s*$/)) l = l.filter(x => !/^[\s|:\-]+$/.test(x) || !x.trim()).map(x => x.trim().replace(/^\||\|$/g, '').split('|').map(cell).join('\t'));
  else if (most(/^[^;]+;.*\d[\s€"]*$/)) l = l.map(x => x.split(';').map(cell).join('\t'));
  else if (most(/^"[^"]*"(?:,"[^"]*")+$/)) l = l.map(x => x.slice(1, -1).split('","').join('\t'));
  if (!most(/\t/)) return s;
  l = l.filter(x => !/\t/.test(x) || /\d/.test(x) || !x.split('\t').some(c => /^(?:τιμ[ήη]|price)(?:\s*\(?€\)?)?$/i.test(c.trim())));
  const three = x => { const c = x.split('\t').map(y => y.trim()).filter(Boolean); return c.length === 3 && PRICE.test(c[2]) && /[α-ωά-ώ]/i.test(c[1]) && !/\d/.test(c[1]) && !SIZE.some(z => z[0].test(c[1])) ? c : null; };
  const rows = l.map(three), full = rows.filter(Boolean), sorts = full.length > 1 && full.every(c => groups[0].i.some(d => norm(d.el) === norm(c[0]))); let last = '';
  return l.flatMap((x, i) => { const c = rows[i]; if (!c) { const two = x.split('\t').map(y => y.trim()).filter(Boolean); return [two.length === 2 && !/\d/.test(x) && /[α-ωά-ώ]/i.test(two[0]) && !/[α-ωά-ώ]/i.test(two[1]) ? two.join(' / ') : x]; } if (!sorts) return [`${c[0]}\t${c[2]}`, `(${c[1]})`]; const head = c[0] === last ? [] : [c[0] + ':']; last = c[0]; return [...head, `${c[1]}\t${c[2]}`]; }).join('\n'); };
const MANY = /^(?:\d{1,3}[.,]\d{1,2}\s*€?\s+)+\d{1,3}[.,]\d{1,2}\s*€?$/;
const KIND = /^(?:πιτσ|κρεπ|βαφλ|ομελετ|μακαρον|ποικιλι|σαλατ|σουπ|πιτα|κρασι|μπιρ|μπυρ|ουζο|τσιπουρ|τσικουδ|ρακι|ρακη|ουισκ|βοτκ|τζιν|ρουμι|τεκιλ|λικερ|μαστιχ|σοκολατ|τσαι|καφε|χυμ|παγωτ|τουρτ|γρανιτ|σαγκρ|γυρο|σκεπαστ|καλαμακι|κοντοσουβλ|κοτοπουλ|μοσχαρ|χοιριν|αρν|κατσικ|μπριζολ|μπιφτεκ|λουκανικ|τηγανι|γαριδ|χταποδ|καλαμαρ|σαγανακ|φετα|ριζοτ|κρουασαν|μπουγατσ|γλυκ)[α-ω]*$/;
const isDish = l => { const k = norm(l); return /[α-ω]/.test(DOC.plain(l)) && !KIND.test(DOC.plain(l)) && groups.some((x, i) => i && x.i.some(d => norm(d.el) === k)); };
// what stands after the price in a line, put the way priced() reads it. Longer lines are no dishes and are left alone, so nothing here can be slow
// «Μουσακάς 9 (1,3,7)», «9,00€ 1,3,7», «9 (Α,Γ)»: codes of allergens, not a second price. They go first, and what is left is looked at again
// «Σοκολάτα 3,5 (ζεστή)», «Καφές 2,5 με γάλα»: the number before the words is the price. «Μαργαρίτα 8/10/12»: three sizes
const ends = raw => {
  const num = t => +t.replace(',', '.'), few = t => t.split(/(?:και|[\s,.·&-])+/).filter(Boolean).every(x => +x > 0 && +x < 15), abc = '[A-ZΑ-Ω](?:[\\s,.·-]+[A-ZΑ-Ω])', lettered = new RegExp(`\\d\\s?€?\\s*[([]${abc}+[)\\]]`).test(raw), codes = t => (/^\d(?:και|[\d\s,.·&-])*$/.test(t) && few(t)) || new RegExp(`^${abc}${lettered ? '*' : '+'}$`).test(t);
  const bare = a => a.replace(/\d+(?:[.,]\d+)?\s?(?:ml|cl|lt?|gr?|γρ|λίτρ[αο]|τεμ)(?![a-zα-ω])\.?/gi, 'x'), sure = a => /\d[.,]\d{1,2}(?:\s?(?:€|ευρ[ώω]))?$|\d\s?(?:€|ευρ[ώω])$|€\s?\d{1,3}$/.test(a), plain = a => /[a-zα-ωά-ώ)*]\s+(?:[1-9]\d?|1\d\d)$/i.test(a) && !/\d.*\s\d/.test(bare(a)) && !/(?:^|\s)για\s+\d+$/i.test(a), euro = a => /(?:€|ευρ[ώω])$|€\s?\d+$/.test(a) ? a : a + '€';
  const P = '\\d{1,3}(?:[.,]\\d{1,2})?\\s?€?', SIZES = new RegExp(`^([^\\d]*[a-zα-ωά-ώ)*][^\\d]*\\s)((?:${P}\\s?/\\s?){2,4}${P})$`, 'i');
  const list = l => { const m = l.match(/^(.*[^\s,])\s+((?:1?\d,\s?)*1?\d)$/); return m && few(m[2]) && over(m[1]) ? [m[1], m[2]] : null; };
  // where a price has just been written: codes may follow
  const over = a => sure(a) || /[a-zα-ωά-ώ)*]\s+(?:[1-9]\d?|1\d\d)$/i.test(a) || SIZES.test(a) || (/[a-zα-ωά-ώ)*]\s+\d{1,3}(?:[.,]\d{1,2})?\s?€?\s?\/\s?\d{1,3}(?:[.,]\d{1,2})?\s?€?$/i.test(a) && !/\s[13]\/[248]$/.test(a)) || /\d\s?€?\s*(?:το|ανά|\/)\s*(?:κιλό|kg)$/i.test(a) || /\d\s?€?\s*\([^()]*[a-zα-ωά-ώ][^()]*\)$/i.test(a);
  const rows = raw.split('\n').map(l => l.trimEnd()).filter(l => !/^\s*(?:[-–—]\s*\d{1,3}\s*[-–—]|σελ(?:ίδα|\.)?\s*\d{1,3}(?:\s*(?:\/|από)\s*\d+)?)\s*$/i.test(l)), coded = rows.some(l => l.length < 200 && /,.*,/.test(list(l)?.[1] || ''));
  const look = was => {
    // «9,00 1.3.7», «9 1-3-7», «9€ 1/3»: the same codes with dots, dashes or slashes. Only two numbers may also be a second price, a fraction or two more sizes
    const l = was.replace(/((\d{1,3}(?:[.,]\d{1,2})?)\s?€?)\s+(1?\d(?:([.\/-])1?\d)(?:\4 ?1?\d)*)$/, (m, a, p, b, c) => { const n = b.split(c), sign = /€|[.,]\d\d$/.test(a); return few(n.join(',')) && (n.length > 2 || (c === '.' ? a.includes('€') && +b < num(p) : sign || (!/^[13]\/[24]$/.test(b) && +n[0] < num(p)))) ? `${euro(a)} ${n.join(', ')}` : m; });
    // a bracket of codes, wherever it stands after the price
    for (const m of l.matchAll(/\s*[([]([^()[\]]*)[)\]]/g)) { const a = l.slice(0, m.index).trimEnd(); if (codes(m[1].trim()) && over(a)) return look(`${a} ${l.slice(m.index + m[0].length)}`.trimEnd()); }
    const t = list(l); if (t) { const [a, b] = t, n = a.match(/\s(\d{1,3})$/); if (b.includes(',') ? coded || (/,\s/.test(b) && sure(a)) || SIZES.test(a) || (n && +n[1] > +b.replace(',', '.')) : coded && sure(a)) return look(/\d$/.test(a) ? euro(a) : a); if (coded && plain(a)) return `${a}€ ${b}€`; }
    const m = l.match(/^([^()]*(?:\([^()]*\)[^()]*)?)\(([^()]*)\)$/), a = m?.[1].trimEnd(), b = m?.[2].trim();
    if (m && /[a-zα-ωά-ώ]/i.test(b) && !/^(?:lt|ml|cl|λίτρ|κιλ|gr|γρ|kg|άτομ|ατόμ|τεμ)/i.test(b)) { if (/€\s?\d{1,3}(?:[.,]\d{1,2})?$/.test(a)) return `${a.replace(/€\s?([\d.,]+)$/, '$1€')} (${b})`; if ((plain(a) && !/\s1$/.test(a)) || (/[a-zα-ωά-ώ)*]\s+[1-9]\d{0,2}[.,]\d{1,2}$/i.test(a) && !/\d.*\s\d/.test(bare(a)))) return `${a}€ (${b})`; }
    const w = l.match(/^([^\d]+\s[1-9]\d{0,2}(?:[.,]\d{1,2})?\s?€?) ((?:με|από|για|χωρίς) [^\d]*(?:\d [^\d]+|\d[\/-]\d[^\d]*)?)$/i); if (w && !/(?:^|\s)για\s+\d+\s?€?$/i.test(w[1])) return `${euro(w[1])} (${w[2]})`;
    const z = l.match(SIZES), n = z && z[2].replace(/[€\s]/g, '').split('/'); if (n && !/^(?:κατάλογ|μεν|ημερομην|ισχύ|από|έως|τιμ)/i.test(l) && n.every((x, i) => !i || +x.replace(',', '.') > +n[i - 1].replace(',', '.'))) return z[1] + n.map(x => x + '€').join(' ');
    // «Χωριάτικη 7 / Greek salad»
    const en = l.match(/^([^\d]+\s\d{1,3}(?:[.,]\d{1,2})?)\s?\/\s?([a-z][a-z ,'&-]+)$/i); if (en) return `${en[1]}€ (${en[2]})`;
    // «Ρετσίνα 500ml 5 12»: two prices after a size
    const two = l.match(/^(.*\d\s?(?:ml|cl|lt?))\s+(\d{1,2})\s+(\d{1,3})$/i); return two && +two[2] < +two[3] ? `${two[1]} ${two[2]}€ ${two[3]}€` : l;
  };
  // «Fix 0,33 3 | 0,5 4,50», «330ml 3 500ml 4», «1/4 3 1/2 6 1lt 11»: a volume and a price, twice or more
  const VOL = '(0[.,]\\d{1,2}\\s?(?:lt?|λ)?|\\d{2,4}\\s?(?:ml|γρ\\.?|gr?)|(?:τέταρτο|μισό|ένα|3/4|1)\\s?(?:κιλό|λίτρο)|τέταρτο|μισό|κιλό|λίτρο|\\d{1,3}\\s' + HOW + '|[13]/[24]|½|¼|\\d(?:[.,]\\d)?\\s?(?:lt?|λ|kg))\\s+(\\d{1,3}(?:[.,]\\d{1,2})?)\\s?€?', PAIRS = new RegExp(`^([^\\d]*[^\\d\\s]\\s+)(${VOL.replaceAll('(', '(?:').replaceAll('(?:?:', '(?:')}(?:\\s*[|/,]?\\s+(?=[\\d½¼]|μισό|ένα|τέταρτο|κιλό|λίτρο)|$)){2,}$`, 'i');
  const volumes = was => { const c = was.match(/^(.*\S)\s*(\(1?\d(?:\s?,\s?1?\d)*\))$/), l = c ? c[1] : was, m = l.match(PAIRS); return m ? m[1] + [...l.slice(m[1].length).matchAll(new RegExp(VOL, 'gi'))].map(([, v, p]) => `${/κιλό|\s?[α-ωά-ώ]{2}/i.test(v) ? v : v === '1/4' ? '¼' : v === '1/2' ? '½' : v === '3/4' ? v : /^0[.,]\d+$/.test(v) ? v + 'lt' : v.replace(/\s/g, '')} ${p}€`).join(' ') + (c ? ' ' + c[2] : '') : was; };
  // «9 αλλ. 1,3», «(Α: 1,7)», «{1,3}», «9 Α1 Α4», «14 *2», «4 1 3 7»: the same codes, written in one way before anything looks at them
  // Three bare numbers are prices only when one of them cannot be a code (over 14), and codes only when they start below the price here or in three other lines. What neither settles stays for the notice
  const many = t => t.match(/\d+/g), up = b => many(b).every((x, i, n) => !i || +x > +n[i - 1]), seen = rows.filter(l => { const m = l.length < 200 && l.match(/^[^\d]*[a-zα-ωά-ώ)*]\s+(\d{1,2}(?:[.,]\d{1,2})?)\s?€?((?:\s+1?\d){2,})$/i); return m && up(m[2]) && few(m[2]) && +many(m[2])[0] < num(m[1]); }).length > 2;
  const euros = l => (l.includes('€') ? l : l.replace(/^([^\d]*\s(\d{1,3}(?:[.,]\d{1,2})?))\s?[ΕE]\s+(1?\d(?:\s?,\s?1?\d)*)$/, (m, a, p, b) => (few(b) && +many(b)[0] < num(p) ? `${a}€ (${b})` : m)).replace(/(\d)\s?(?:[ΕE](?![a-zA-Zα-ωΑ-Ωά-ώΆ-Ώ\d]|\s+[\d.,]+\s*$)\.?|[εe]\.?(?=\s*(?:$|\/\s?\d)))/g, '$1€')), // «Κρασί (½ κιλό) 5€ (1 κιλό) 9€»
  // «Χωριάτικη (μικρή) 5 (μεγάλη) 8», «Κρασί 3€/5€/9€ (¼, ½, 1lt)», «Κρασί (¼, ½, 1lt) 3/5/9»
  kindly = l => (/^[^()\d]+(?:\((?=[^()]*[a-zα-ωά-ώ½¼/])[^()]+\)\s*\d{1,3}(?:[.,]\d{1,2})?\s*(?:[/,|]\s*)?){2,}$/i.test(l) && !/^(?:αλλεργ|κωδικ)/i.test(l) ? l.replace(/(\)\s*\d{1,3}(?:[.,]\d{1,2})?)\s*[/,|]?(?=\s*(?:\(|$))/g, '$1€ ').trim() : l),
  signs = l => (/€\s?\d[\d.,]*\s*\/\s*€/.test(l) ? l.replace(/€\s?(\d{1,3}(?:[.,]\d{1,2})?)(?=\s*(?:\/|$))/g, '$1€').replace(/€\s*\/\s*/g, '€ / ') : l), // «€3/€5»
  paired = was => { const code = was.match(/^(.*\S)\s*(\(1?\d(?:\s?,\s?1?\d)*\))$/), l = code ? code[1] : was; const O = '\\d{1,3}(?:[.,]\\d{1,2})?(?:\\s?€)?', p = `(${O}(?:\\s?/\\s?${O}){1,4})`, /* one way only to read each space, or a long line takes forever */ a = l.match(new RegExp(`^([^\\d(]*[^\\d(\\s])\\s*${p}\\s*\\(([^()]+)\\)$`)), b = !a && l.match(new RegExp(`^([^\\d(]*[^\\d(\\s])\\s*\\(([^()]+)\\)\\s*${p}$`)); if (!a && !b) return was;
    const n = (a ? a[2] : b[3]).replace(/[€\s]/g, '').split('/'), z = (a ? a[3] : b[2]).split(/\s*\|\s*|,\s+|\s+\/\s+|\/(?!\d)/).map(x => x.trim()); return n.length === z.length && z.every(isSize) ? `${(a || b)[1]} ${z.map((x, i) => `${x} ${n[i]}€`).join(' ')}${code ? ' ' + code[2] : ''}` : was; },
  unbracket = l => { const re = new RegExp(`\\(((?:½|¼|\\d\\/\\d|\\d{1,3}|\\d?[.,]\\d+|μισ[όο]|ένα|τέταρτο)\\s?(?:κιλ[όο]|λίτρο|lt?|λτ|ml|γρ\\.?|${HOW}))\\)(?=\\s*\\d)`, 'gi'); return (l.match(re) || []).length > 1 ? l.replace(re, '$1') : l; },
  plainly = l => volumes(euros(unbracket(kindly(paired(signs(l)))).replace(/^(.*\S) για (\d .*) για (?=\d{1,2} (?:άτομ|ατόμ))/i, '$1 $2 ').replace(/(^|.)(\s?)(?:½|1\/2)\s?(?=(?:κιλ[όο]|λίτρο)(?!\)))/gi, (m, a, b, at, all) => (/[1-9]/.test(a) && !/\d/.test(all.slice(0, at)) ? m : `${a}${b}${/[Α-ΩΆ-Ώ]/.test(all[at + m.length]) ? 'ΜΙΣΌ' : 'μισό'} `)).replace(/(?:¼|1\/4)\s?(?=(?:κιλ[όο]|λίτρο)(?!\)))/gi, (m, at, all) => (/[Α-ΩΆ-Ώ]/.test(all[at + m.length]) ? 'ΤΈΤΑΡΤΟ ' : 'τέταρτο ')))).replace(/\{([^{}]*)\}/g, '($1)').replace(/((?:^|\s)\d{1,3})([⁰¹²³⁴⁵⁶⁷⁸⁹]{2})(?=\s?€?$)/, (m, a, b) => (b.normalize('NFKC') > 14 || b === '⁰⁰' ? a + ',' + b.normalize('NFKC') : m)).replace(/(\s0[.,]\d{1,2}\s?(?:l|lt|λ)?)\s+€(\d{1,3}(?:[.,]\d{1,2})?)$/i, '$1 $2€').replace(/(\d\s?€?)\s*[([]?\s*(?:(?:αλλ?|αλλεργ[α-ωά-ώ]*|allerg[a-z]*)\s?[.:]{0,2}|α\s?[.:]{1,2})\s*(1?\d(?:[\s,.;+&\/-]+1?\d)*)\s*[)\]]?$/i, (m, a, b) => (few(many(b).join(',')) ? `${a} (${many(b).join(', ')})` : m))
    .replace(/(\d\s?€?)((?:[\s,]+[AΑ]1?\d)+)$/, (m, a, b) => `${a} (${many(b).join(', ')})`).replace(/(\d\s?€?)\s+\*(1?\d)$/, '$1* ($2)')
    .replace(/^([^\d]*[a-zα-ωά-ώ)*]\s+)(\d{1,3}(?:[.,]\d{1,2})?)\s?€?((?:\s+1?\d){2,})$/i, (m, a, p, b) => (num(p) > 99 || !up(b) ? m : +many(b)[0] > num(p) && many(b).some(x => x > 14) ? `${a}${[p, ...many(b)].map(x => x + '€').join(' ')}` : few(b) && (seen || +many(b)[0] < num(p)) ? `${a}${p}€ (${many(b).join(', ')})` : m))
    .replace(/(\d\s?€?)\s*([¹²³⁴⁵⁶⁷⁸⁹⁰][¹²³⁴⁵⁶⁷⁸⁹⁰,.\s]*)$/, (m, a, b) => `${a} (${b.normalize('NFKC').trim()})`)
    // «28 κιλό (4)», «28,50 κιλό 4»: the price of a kilo and a code
    .replace(/^([^\d]*\s)(\d{1,3}(?:[.,]\d{1,2})?)\s?(€?)\s*(?:το\s)?(?:κιλ[όο]|kg)\s*(\(?)\s*(1?\d(?:\s?,\s?1?\d)*)\s*\)?$/i, (m, a, p, e, b, c) => (few(many(c).join(',')) && (b || !SIZED.test(a)) && (num(p) < 1 ? e : +many(c)[0] < num(p) && num(p) >= 2) && (e || /[.,]\d\d$/.test(p) || num(p) >= (b ? 5 : 10)) ? `${a}${p}€ το κιλό (${c})` : m))
    // «8,50 - 11 - 15 (1,7)»
    .replace(/^([^\d]*[a-zα-ωά-ώ)*]\s+)(\d{1,3}(?:[.,]\d{1,2})?(?:\s+[–-]\s+\d{1,3}(?:[.,]\d{1,2})?){2,4})\s*(\([\d\s,]+\))?$/i, (m, a, b, c) => { const n = b.split(/\s+[–-]\s+/); return n.every((x, i) => !i || num(x) > num(n[i - 1])) && n.some(x => num(x) > 14 || /[.,]/.test(x)) && (!c || few(many(c).join(','))) ? a + n.map(x => x + '€').join(' ') : m; })
    // «3,50 | 1 | 7», «3 – 1,7», «2,5€ 7», «14 (4) 400γρ», «6 1-3-7 με μέλι»
    .replace(/(\s\d{1,3}(?:[.,]\d{1,2})?)\s?€?((?:\s*\|\s*1?\d){2,}|\s+[–-]\s+1?\d(?:,1?\d)+)$/, (m, a, b) => (up(b) && few(many(b).join(',')) && +many(b)[0] < num(a.trim()) ? `${a}€ (${many(b).join(', ')})` : m))
    .replace(/^([^\d€]*?(\d{1,3}(?:[.,]\d{1,2})?)\s?€)\s+(\d|1[0-4])$/, (m, a, p, b) => (+b <= num(p) ? `${a} (${b})` : m))
    .replace(/(\s\d{1,3}(?:[.,]\d{1,2})?\s?€?)\s*\((1?\d(?:\s?,\s?1?\d)*)\)\s+(\d{2,4}\s?(?:γρ|gr?|ml)\.?)$/i, (m, a, b, c) => (few(b) ? ` ${c}${a} (${b})` : m))
    .replace(/^([^\d]*[a-zα-ωά-ώ)*])\s+(\d{1,3}(?:[.,]\d{1,2})?)\s?€?\s+(1?\d(?:[-.,]1?\d){2,})\s+([a-zα-ωά-ώ][^\d]*)$/i, (m, a, p, b, c) => (few(many(b).join(',')) ? `${a} ${c} ${p}€ (${many(b).join(', ')})` : m));
  return rows.map(was => { was = was.length < 200 ? plainly(was) : was; was = was.replace(/(\d)\s?ευρ[ώω](?![α-ωά-ώ])/gi, '$1€').replace(/(\d[.,]\d\d\s?€?|\d€)\s+((?:1?\d\.)+)$/, (m, a, b) => (few(b) ? `${a} (${b.match(/\d+/g).join(', ')})` : m)).replace(/(\d)\.$/, '$1').replace(/\s1?\d(?:\s*(?:[.,&;+]|και)\s*1?\d){2,}$/, t => (/[&;+]|και|\s\./.test(t) && few(many(t).join(',')) ? ` (${many(t).join(', ')})` : t)); if (was.length >= 200 || !/[a-zα-ωά-ώ].*\d/i.test(was)) return was; /* the asterisk of frozen things goes to the name, and stays there */ const own = was.replace(/(\d\s?€?)\s*\*+(?=\s*[([])/, '$1').replace(/\s*\*+$/, ''), star = own !== was, l = own.split('€').length === 2 ? own.replace(/([^\d\s]\s+)€\s?(\d{1,3}(?:[.,]\d{1,2})?)(?![\d.,])/, '$1$2€') : own, to = look(l); return star && priced(to) ? to.replace(/^((?:\s*\d{1,3}[.)]\s*)?[^\d(€]*[^\d\s(€:.–·-])/, '$1*') : to === own ? was : to; }).join('\n');
};
// capitals carry no accents and many people type without them, but the rules here know a size by its accented word
const ACCENTS = new Map('διπλή διπλό διπλός μονή μονός μικρή μικρό μικρός μικρές μικρά μεγάλη μεγάλο μεγάλος μεγάλες μεγάλα μεσαία μεσαίο μεσαίος μεσαίες οικογενειακή οικογενειακό οικογενειακές ολόκληρο ολόκληρη ολόκληρα μισό μισή τέταρτο κιλό κιλά λίτρο λίτρα καράφα καραφάκι ποτήρι μπουκάλι φιάλη μερίδα μερίδες μπάλα μπάλες τεμάχιο τεμάχια κομμάτι κομμάτια άτομο άτομα ατόμου ατόμων ατομική ατομικό ατομικές από χωρίς κατεψυγμένο κατεψυγμένα κατεψυγμένη κατεψυγμένες κατεψυγμένος κατεψυγμένοι παρέα καλαμάκια καλαμάκι πιατέλες πιατέλα σφηνάκια σφηνάκι υλικά τηγανιές σκεπαστές αλμυρές γλυκές παγωτά φρέσκοι φρέσκα απλά ζεστοί κρύοι σοκολάτες πουλερικά ποικιλίες χειροποίητα αρτοσκευάσματα ομελέτες προσφορές πακέτα ντελίβερι μπουγάτσες χοιρινά αρνίσια'.split(' ').map(w => [DOC.plain(w), w]));
const accents = s => s.replace(/[Α-Ωα-ως]+/g, (w, at) => { const a = !/[ά-ώΐΰΆ-Ώ]/.test((s[at - 1] || '') + (s[at + w.length] || '')) && ACCENTS.get(DOC.plain(w)); return !a ? w : w === w.toLowerCase() ? a : w === w.toUpperCase() ? a.toUpperCase() : a[0].toUpperCase() + a.slice(1); });
// «0,75 λίτρο 18€», «1½ κιλό 45€»: how much it is, when a price comes after it. «9,50 κιλό» alone is the price
const LATER = '(?=\\)?\\s*[:.\\-–—]*\\s*€?\\s*\\d)', much = s => s.replace(/¾/g, '3/4').replace(new RegExp(`(^|[\\s(])([1-9])½\\s?(?=(?:κιλ[όά]|λίτρ[οα])${LATER})`, 'gim'), '$1$2,5 ').replace(new RegExp(`(^|[\\s(])(0[.,]\\d{1,3}|[1-9][.,]5)\\s?(κιλ[όά]|λίτρ[οα])${LATER}`, 'gim'), (m, a, n, u, at, all) => { const p = all.slice(at + m.length).match(/^[^\d\n]*(\d+(?:[.,]\d+)?)\s?(€?)/), amount = +n.replace(',', '.'), kilo = /^κ/i.test(u); return kilo && amount < 1 && ![.25, .5, .75].includes(amount) && p && !p[2] && /^\d+$/.test(p[1]) && +p[1] < amount * 3 ? `${a}${n}€ το κιλό` : a + n + (kilo ? 'kg' : 'lt'); });
const parse = raw => {
  let all = '';
  raw = ends(much(accents(raw.replace(/\(\*\)/g, '*'))));
  const s = tidy(sheet(raw.split('\n').map(l => (LEGEND.test(DOC.plain(l)) ? '' : l)).join('\n'))), stars = /^\s*\(?\*+\)?\s*[:=]?\s*(?:τα\s+)?κατεψ/im.test(DOC.plain(raw)) || raw.split('\n').some(l => LEGEND.test(DOC.plain(l)));
  const known = l => { const two = /^[Α-ΩΆ-Ώ][^\d]*$/.test(l) && l.replace(/:$/, '').split(/,| και | & /); if (two?.length === 2 && two.every(headed)) return true; let k = norm(l.replace(/\s*\([^)]*\)$|:$/g, '')); if (k === 'κρεατα') k = norm(ALSO[k]); return groups.some((x, i) => norm(x.el) === k || (!i && x.i.some(d => d.en.toLowerCase() === k)) || (!i && x.i.some(d => norm(d.el) === k))); };
  // prices alone on their lines are prices without a sign too, when there are more than one of them. 1, 2, 3 among dishes that have their price beside them are the numbers of the pages
  const rowsOf = s.split('\n'), bare = /^\s*\d{1,3}(?:[.,]\d{1,2})?\s*$/, alone = (n => n.length > 1 && (n.length > rowsOf.filter(l => !bare.test(l) && priced(l.trim())).length || !n.every((x, i) => /^\d+$/.test(x) && (!i || +x === +n[i - 1] + 1))))(rowsOf.filter(l => bare.test(l)).map(l => l.trim())), lone = l => l.split(' ').every(w => ALONE.test(w));
  let gap = false; const L = [];
  for (const raw of rowsOf.map(l => (alone && bare.test(l) ? l.trim() + '€' : l))) { const l = raw.replace(/\s+/g, ' ').trim(); if (l && !foot(l)) { const m = l.match(/^([^:\d]{3,40}):\s+(.*[α-ωά-ώa-z]{3}.*\d.*)$/i); if (m && known(m[1])) L.push({ l: m[1] + ':', gap }, { l: m[2], gap: false }); else L.push({ l, gap }); } gap = !l; }
  const low = l => /^[(a-zα-ωά-ώ]/.test(l);
  // «Μεζέδες (όλα 5€)»: the same price for every name under it
  L.forEach((x, i) => { const own = priced(x.l), m = x.l.match(ALL) || (own?.length === 1 && known(own[0].n.el) && L[i + 2] && [1, 2].every(n => !L[i + n].gap && !low(L[i + n].l) && !known(L[i + n].l) && !/\d/.test(L[i + n].l)) && [0, own[0].n.el, own[0].p]); if (!m) return; let k = i + 1; for (; L[k] && !L[k].gap && !low(L[k].l) && !known(L[k].l) && !priced(L[k].l); k++) L[k].l += ` ${m[2]}€`; if (k > i + 1) x.l = m[1] + ':'; });
  // the names over line i that still wait for a price, up to the section they are in
  const wait = i => { const a = []; for (let k = i - 1; k >= 0 && !priced(L[k].l) && !ALONE.test(L[k].l); k--) { if (known(L[k].l)) return a; if (!low(L[k].l) && !/,|^(?:Με|Σε|Από|Και) /.test(L[k].l)) a.unshift(L[k]); } return Object.assign(a, { loose: true }); };
  for (let i = L.length - 1; i > 0; i--) { const p = L[i].l.match(MANY) && L[i].l.match(/\d{1,3}[.,]\d{1,2}/g); if (p && wait(i).length === p.length) L.splice(i, 1, ...p.map(l => ({ l, gap: false }))); }
  // fewer prices than names under a section: one was not read, and nobody can tell which. All stay empty rather than wrong
  for (let i = 0; i < L.length; i++) { let n = 0; while (L[i + n] && ALONE.test(L[i + n].l)) n++; const w = n > 1 ? wait(i) : []; if (!w.loose && w.length > n) { for (const x of w) x.open = true; L.splice(i, n); } else i += n; }
  // three names and then their three prices, as a photo of two columns comes out; the name of a section among them has no price
  for (let i = 0; i < L.length; i++) { let n = 0; while (L[i + n] && ALONE.test(L[i + n].l)) n++; const near = L.slice(Math.max(0, i - n), i), far = n > 2 ? L.slice(0, i).filter(x => !known(x.l)).slice(-n) : near, to = far.length === n ? far : near; if (n > 2 && to.length === n && to.every(x => !priced(x.l))) { to.forEach((x, k) => { x.l += ' ' + L[i + k].l; }); L.splice(i, n); } else i += n; }
  // «Τζατζίκι», «Tzatziki», «4,00€», each on its own line: the price goes to the Greek name
  const trio = i => i > 1 && L[i] && ALONE.test(L[i].l) && /[a-z]{3}/i.test(DOC.plain(L[i - 1].l)) && !/[α-ωά-ώ\d]/i.test(L[i - 1].l) && /[α-ωά-ώ]/i.test(L[i - 2].l) && !ALONE.test(L[i - 2].l) && !priced(L[i - 2].l), often = L.filter((x, i) => trio(i) && !known(L[i - 2].l)).length > 1;
  for (let i = L.length - 1; i > 1; i--) if (trio(i) && (same(L[i - 2].l, L[i - 1].l) || (often && !known(L[i - 2].l)))) { L[i - 2].l += ' ' + L[i].l; L[i - 2].en = L[i - 1].l; L.splice(i - 1, 2); }
  // a price alone on its line belongs to the name above it, over what describes that name
  const about = k => low(L[k].l) || ((/,/.test(L[k].l) || /^(?:Με|Σε|Από|Και) /.test(L[k].l)) && !known(L[k - 1].l) && (L[k - 1].l !== L[k - 1].l.toUpperCase() || L[k].l === L[k].l.toUpperCase()));
  for (let i = L.length - 1; i > 0; i--) if (lone(L[i].l) || ALONE.test(L[i].l)) { const k = i > 1 && about(i - 1) && !priced(L[i - 2].l) ? i - 2 : i - 1; if (!priced(L[k].l)) { L[k].l += ' ' + L[i].l; L.splice(i, 1); } }
  // empty lines mean something only where they are not between all the lines
  const blanks = L.filter(x => x.gap).length, spaced = blanks > 0 && blanks < L.length * .6, rows = L.map(x => (x.open ? [{ n: named(x.l.slice(0, 100)), d: {}, p: null, al: [] }] : priced(x.l)) || (ASK.test(x.l) && !low(x.l) && !known(x.l) ? (([, a, b]) => [{ n: named(calm(a)), d: { el: b.trim() }, p: null, al: [] }])(x.l.match(ASK)) : null) || (/\d\s*€|€\s*\d/.test(x.l) && !low(x.l) ? [{ n: named(x.l.slice(0, 100)), d: {}, p: null, al: [] }] : null)), g = [];
  // so does a dish of our list under another dish, with its price forgotten: it is not a new section, nor what the dish above has in it.
  // One word that heads its own kinds («Βότκα», «Γύρος» over «Γύρος χοιρινός») stays a section, and so does a name over dishes we do not know. Two in a row are what a set menu has in it
  const dish = l => !known(l) && isDish(l);
  for (let i = L.length - 1; i > 0; i--) { const { l, gap } = L[i], next = L[i + 1] && !L[i + 1].gap && rows[i + 1]; if (!rows[i] && !gap && !/:$/.test(l) && l[0] !== l[0].toLowerCase() && dish(l) && (!next || (find(next[0].n.el) && !DOC.plain(next[0].n.el).startsWith(DOC.plain(l).slice(0, 4)))) && (l !== l.toUpperCase() || L[i - 1].l === L[i - 1].l.toUpperCase())) { if (rows[i - 1] && (next || !L[i + 1] || L[i + 1].gap || known(L[i + 1].l))) rows[i] = [{ n: named(l), d: {}, p: null, al: [] }]; } }
  // a line with a price that could not be read stays a dish without one, for the owner to see and fix
  L.forEach(({ l, gap, en }, i) => { const last = g.at(-1);
    // «(όλα με πατάτες και τζατζίκι)» is said of all, not of the dish above it
    if (!rows[i] && !all && /^[(*]*\s*όλ(?:α|ες|οι)\s+(?:με|τα|τις|οι|σερβίρ|συνοδεύ)/i.test(l)) { all = l.replace(/^[(*\s]+|[)\s]+$/g, ''); return; }
    if (rows[i]) { if (!last) g.push({ n: named('Κατάλογος'), i: [] }); g.at(-1).i.push(...rows[i]); if (en) g.at(-1).i.at(-1).n.en = en; return; }
    // the English of the dish above, on its own line
    const up = rows[i - 1] && last?.i.at(-1); if (up && !/[α-ω]/.test(DOC.plain(l + up.n.el.replace(/[^a-z]/gi, ''))) && /[a-z]{3}/i.test(l) && /[α-ω]/.test(DOC.plain(up.n.el)) && same(up.n.el, l)) { up.n.en = l; return; }
    const caps = l === l.toUpperCase() && /[Α-ΩA-Z]{3}/.test(DOC.plain(l).toUpperCase()), title = !last?.i.length || known(l) || (!low(l) && (caps || /:$/.test(l) || (spaced ? gap : rows[i + 1] && !/,|^(Με|Σε|Από|Και) /.test(l) && l.split(' ').length < 5)));
    const kilo = /\s*\((?![^()]*μισ)[^()]*κιλ[οό][^()]*\)\s*:?$/i; // «Ψάρια (τιμή κιλού)»: every price under it is for a kilo
    if (bare.test(l)) return;
    if (title) g.push({ kg: kilo.test(l), n: named(l.replace(kilo, '').replace(/^[•*·\-–]\s*|:$/g, '').replace(/^[^(]+/, calm), '', true), i: [] });
    else { const d = last.i.at(-1).d; d.el = ((d.el ? d.el + ' ' : '') + l.replace(/^\((.*)\)$/, '$1')).slice(0, 220); } });
  for (const x of g) { if (x.kg) for (const i of x.i) i.kg = !/μερίδα/i.test(`${i.n.el} ${i.d.el || ''}`); delete x.kg; }
  // «Μαργαρίτα» is a pizza among the pizzas and a cocktail elsewhere
  for (const x of g) if (/^πιτσ/.test(norm(x.n.el))) for (const i of x.i) if (!i.n.en) { const z = i.n.el.match(/^(.*\S) \(([^()]+)\)$/), of = z && isSize(z[2]); i.n = { ...(of ? named('Πίτσα ' + z[1], z[2]) : find('Πίτσα ' + i.n.el)), el: i.n.el }; }
  // «Burger - μπιφτέκι, τσένταρ, μαρούλι - 9,50»: what comes after the dash is what is in it
  for (const i of g.flatMap(x => x.i)) { const m = !i.d.el && i.n.el.match(/^(.{3,60}?)\s[-–—]\s([α-ωά-ώa-z][^,]*,.+)$/); if (m) { i.n = named(m[1]); i.d.el = m[2].slice(0, 220); } }
  for (const { d } of g.flatMap(x => x.i)) if (d.el) Object.assign(d, beside(d.el));
  const out = twoNames(g.filter(x => x.i.length)); if (all) out.note = { el: all[0].toUpperCase() + all.slice(1) }; else if (stars && out.some(x => x.i.some(i => /\*/.test(i.n.el)))) out.note = { el: 'Τα κατεψυγμένα σημειώνονται με αστερίσκο.', en: 'Frozen products are marked with an asterisk.', de: 'Tiefgekühlte Produkte sind mit einem Sternchen gekennzeichnet.', fr: 'Les produits surgelés sont signalés par un astérisque.' }; return out;
};
// whatever way a price was written, a dish with a number left in its name, or with no name at all, may have the wrong one: the builder asks for a second look
const LEFT = new RegExp(`(?:^|[\\s(])${SZ}\\)?\\s+\\d{1,3}(?:[.,]\\d{1,2})?\\s(?:.*[\\s(])?${SZ}\\)?$`, 'i');
// «Αρνί (μπούτι) 30€ (πλευρά) 26€ το κιλό»: is the first one by the kilo too?
const unweighed = (el, kg, next) => { const a = !kg && next?.kg && el.match(/^(.*\S) \(([^()]+)\)$/); return !!a && next.n.el.startsWith(a[1] + ' (') && !isSize(a[2]) && !/\d|½|¼|άτομο|(?:^|\s)(?:για|με)\s/i.test(a[2]); };
const odd = g => g.flatMap(x => x.i).filter(({ n: { el }, p, kg }, at, all) => p !== null && (unweighed(el, kg, all[at + 1]) || !/[a-zα-ωά-ώ]{2}/i.test(el) || /\s\d{1,3}(?:[.,]\d{1,2})?\s+\d{1,3}\s+[a-zα-ωά-ώ]/i.test(el) || /\d\s*[EΕ]$/.test(el) || LEFT.test(el) || ((([, x]) => x && !(+x > 99 && +x > p))(el.replace(/\s[13]\/[24](?!\d)/g, '').match(/\s(\d{1,3})(?:[.,]\d{1,2})?\s*(?:€.*|\/.*|\(.*|[,.·-]*)$/) || []) && !/(?:^|\s)(?:μενού|menu|no\.?|νο\.?|νούμερο|για)\s+\d+$/i.test(el))));
// pasted lines that look like a dish and yet are not one: gone altogether, or taken for what another dish has in it, usually because a price was forgotten. Any other line that became a category is not here: the builder names those
const missed = (raw, g) => { const words = s => norm(s).match(/[a-zα-ω]{3,}/g) || [], all = new Set(words(JSON.stringify([g, g.note || '']))), names = g.flatMap(x => x.i.map(i => norm(i.n.el))), inside = g.flatMap(x => x.i.map(i => norm(i.d.el || ''))).filter(Boolean), titles = g.map(x => norm(x.n.el));
  const lines = tidy(sheet(ends(raw))).split('\n').map(x => x.replace(/^[\s\-–•*·]+/, '').replace(/\s+/g, ' ').trim()), first = lines.findIndex(l => titles.includes(norm(l.replace(/:$/, ''))) || priced(l));
  return [...new Set(lines.filter((l, n) => { const k = norm(l); if (!words(l).length || foot(l) || /\d:\d\d\s*(?:[-–—]|έως|ως|μέχρι)\s*\d{1,2}:\d\d/.test(l) || /(?:^|\s)τιμη$/.test(DOC.plain(l)) || groups.some(x => norm(x.el) === k) || (n < first && !isDish(l)) || names.some(x => x.includes(k))) return false;
    // a name and a number that ended up in a title or in what another dish has in it
    if (/\d/.test(l)) { const m = l.match(/^([^\d]{3,60})\s\d{1,3}(?:[.,]\d{1,2})?(?!\d)[^a-zα-ωά-ώ]*$/i), a = m && norm(m[1]); return !!a && (n > first || isDish(m[1])) && !names.some(x => x.includes(a)) && (titles.includes(k) || inside.some(d => d.includes(k)) || !words(m[1]).some(x => all.has(x))); }
    // the name of a dish over dishes that are not of its kind
    if (titles.includes(k)) return isDish(l) && g.some(x => norm(x.n.el) === k && find(x.i[0].n.el));
    return !words(l).some(x => all.has(x)) || (l[0] !== l[0].toLowerCase() && inside.some(d => d.includes(k)) && (isDish(l) || KIND.test(DOC.plain(l)) || (/[α-ω]/.test(DOC.plain(l)) && !/,|^(?:Με|Σε|Από|Και|Χωρίς|Για|Όλα|Όλες|Σερβίρ|Συνοδεύ|Φρέσκ|Τα|Οι|Η|Ο|Το) ?/.test(l) && l.split(' ').length < 4))); }))].map(l => l.slice(0, 60)); };
// a line nobody thought of must not take the whole menu with it: it is left out, and missed() shows it to the owner
const reads = l => { try { parse(l); return true; } catch { return false; } };
const steady = raw => { try { return parse(raw); } catch { try { return parse(raw.split('\n').filter(reads).join('\n')); } catch { return []; } } };
return { groups, LEGEND, find, look: (...a) => { try { return look(...a); } catch { return undefined; } }, beside, parse: steady, missed: (raw, g) => { try { return [...missed(raw, g), ...(g.some(x => x.i.some(i => /\*/.test(i.n.el))) ? [] : raw.split('\n').map(l => l.trim()).filter(l => LEGEND.test(DOC.plain(l)))), ...g.map(x => x.n.el).filter(t => !/[a-zα-ω]/.test(DOC.plain(t)))]; } catch { return raw.split('\n').map(l => l.trim()).filter(l => l && !reads(l)); } }, odd, isDish };
})();
