import { CookMethod, Difficulty, DishCategory, Recipe, StationId } from './types';

interface RawRecipeSeed {
  name: string;
  category: DishCategory;
  method: CookMethod;
  ingredients: string[];
  garnish: string;
  color: number;
  accent: number;
  note: string;
}

const EASY_SEEDS: RawRecipeSeed[] = [
  { name: 'Heirloom Tomato Bruschetta', category: 'Amuse-Bouche', method: 'oven', ingredients: ['Sourdough', 'Heirloom Tomato', 'Basil', 'Garlic'], garnish: 'Aged balsamic pearls', color: 0xb83c2a, accent: 0x4f7d32, note: 'Charred country loaf rubbed with roasted garlic.' },
  { name: 'Chilled Cucumber Gazpacho', category: 'Soup', method: 'cold', ingredients: ['Persian Cucumber', 'Mint', 'Greek Yogurt', 'Olive Oil'], garnish: 'Chive oil droplet', color: 0x6ea85b, accent: 0xe9e6db, note: 'Silky garden emulsion served in frosted coupe.' },
  { name: 'Whipped Ricotta Crostini', category: 'Amuse-Bouche', method: 'oven', ingredients: ['Sheep Ricotta', 'Wildflower Honey', 'Thyme', 'Sea Salt'], garnish: 'Lemon zest', color: 0xf1ece1, accent: 0xd9a13b, note: 'Aerated cream cheese topped with flaky Maldon.' },
  { name: 'Crispy Arancini Milanese', category: 'Hors d’Oeuvre', method: 'fryer', ingredients: ['Saffron Risotto', 'Mozzarella', 'Panko', 'Egg'], garnish: 'Truffle aioli', color: 0xd49c3d, accent: 0xf5eedb, note: 'Golden saffron spheres with molten core.' },
  { name: 'Classic Niçoise Salad', category: 'Salad', method: 'cold', ingredients: ['Haricots Verts', 'Niçoise Olives', 'Quail Egg', 'Tuna'], garnish: 'Shallot vinaigrette', color: 0x5c8041, accent: 0xc96444, note: 'Crisp blanched beans arranged in composed ring.' },
  { name: 'Garlic Butter Prawns', category: 'Seafood', method: 'range', ingredients: ['Wild Prawns', 'Cultured Butter', 'Garlic', 'Parsley'], garnish: 'Charred lemon', color: 0xe07b42, accent: 0x3b6e2f, note: 'Swift high-heat sear emulsified with white wine.' },
  { name: 'Cacio e Pepe', category: 'Pasta & Risotto', method: 'range', ingredients: ['Tonnarelli', 'Pecorino Romano', 'Tellicherry Pepper'], garnish: 'Cracked black pepper', color: 0xe8d9ae, accent: 0x363129, note: 'Glossy starch emulsion in bronze-die pasta.' },
  { name: 'Pomodoro Basil Tagliatelle', category: 'Pasta & Risotto', method: 'range', ingredients: ['San Marzano Tomato', 'Fresh Egg Pasta', 'Sweet Basil'], garnish: 'Parmigiano snow', color: 0xc9422f, accent: 0x3f7835, note: 'Slow-simmered bright tomato butter sauce.' },
  { name: 'Truffle Pommes Frites', category: 'Sauce & Side', method: 'fryer', ingredients: ['Kennebec Potato', 'Duck Fat', 'Black Truffle', 'Chive'], garnish: 'Grated Comté', color: 0xd6ab54, accent: 0x4b6e32, note: 'Double-fried crisp batons tossed warm.' },
  { name: 'Burrata & Fig Carpaccio', category: 'Salad', method: 'cold', ingredients: ['Pugliese Burrata', 'Black Mission Fig', 'Pistachio'], garnish: 'Saba drizzle', color: 0xf0ece2, accent: 0x5a2b42, note: 'Cool cream contrasted with honeyed orchard fruit.' },
  { name: 'French Onion Gratinée', category: 'Soup', method: 'oven', ingredients: ['Sweet Onion', 'Beef Consommé', 'Gruyère', 'Baguette'], garnish: 'Toasted thyme sprig', color: 0x8f5d2c, accent: 0xd9b366, note: 'Caramelized deeply until mahogany sweetness develops.' },
  { name: 'Pan-Seared Halloumi', category: 'Vegetarian', method: 'range', ingredients: ['Cypriot Halloumi', 'Pomegranate', 'Mint', 'Honey'], garnish: 'Aleppo pepper', color: 0xdcb46c, accent: 0x9e2438, note: 'Golden blistered crust with sweet-acid finish.' },
  { name: 'Tempura Zucchini Blossoms', category: 'Vegetarian', method: 'fryer', ingredients: ['Squash Blossom', 'Goat Cheese', 'Rice Flour', 'Soda'], garnish: 'Meyer lemon salt', color: 0xe3ba56, accent: 0x587a36, note: 'Whisper-thin crackling batter around herbed chèvre.' },
  { name: 'Caesar Hearts Royale', category: 'Salad', method: 'cold', ingredients: ['Baby Gem', 'White Anchovy', 'Crouton', 'Parmigiano'], garnish: 'Shaved Reggiano', color: 0x6c9449, accent: 0xebe0c3, note: 'Chilled crisp leaves coated in emulsified yolk.' },
  { name: 'Aglio e Olio Linguine', category: 'Pasta & Risotto', method: 'range', ingredients: ['Linguine', 'Extra-Virgin Olive Oil', 'Garlic', 'Chili'], garnish: 'Toasted pangrattato', color: 0xdfc888, accent: 0xb83c2a, note: 'Silky midnight classic infused gently.' },
  { name: 'Crispy Calamari Fritti', category: 'Seafood', method: 'fryer', ingredients: ['Point Judith Squid', 'Semolina', 'Lemon', 'Fennel'], garnish: 'Saffron rouille', color: 0xd9a85b, accent: 0xe8d8a2, note: 'Flash-fried for tender bite and golden crunch.' },
  { name: 'Roasted Carrot Velouté', category: 'Soup', method: 'range', ingredients: ['Heirloom Carrot', 'Ginger', 'Coconut Cream', 'Cumin'], garnish: 'Toasted pepitas', color: 0xd9732b, accent: 0x3b6939, note: 'High-speed blend finished with brown butter.' },
  { name: 'Steak Tartare Crostini', category: 'Amuse-Bouche', method: 'cold', ingredients: ['Hand-Cut Tenderloin', 'Caper', 'Cornichon', 'Shallot'], garnish: 'Cured quail yolk', color: 0x992b28, accent: 0xe3a830, note: 'Chilled knife-cut beef dressed to order.' },
  { name: 'Herb-Crusted Chicken Paillard', category: 'Meat & Poultry', method: 'range', ingredients: ['Free-Range Breast', 'Tarragon', 'Lemon', 'Arugula'], garnish: 'Olive oil & sea salt', color: 0xd8b177, accent: 0x4b7534, note: 'Pounded thin and seared to crisp tenderness.' },
  { name: 'Parmigiana Eggplant Stack', category: 'Vegetarian', method: 'oven', ingredients: ['Sicilian Eggplant', 'Basil Marinara', 'Fior di Latte'], garnish: 'Crisp fried basil', color: 0xaa3c2d, accent: 0xf2e8d5, note: 'Layered and blistered in deck oven.' },
  { name: 'Mussels Marinière', category: 'Seafood', method: 'range', ingredients: ['PEI Mussels', 'Dry White Wine', 'Shallot', 'Parsley'], garnish: 'Grilled sourdough', color: 0x38353b, accent: 0xe8d597, note: 'Steamed open in aromatic briny broth.' },
  { name: 'Crème Brûlée Vanilla Bean', category: 'Dessert', method: 'oven', ingredients: ['Heavy Cream', 'Egg Yolk', 'Madagascar Vanilla', 'Sugar'], garnish: 'Torched amber crust', color: 0xe6c782, accent: 0x8a4d19, note: 'Silky custard chilled beneath shattering glass sugar.' },
  { name: 'Lemon Sorbet Champagne', category: 'Dessert', method: 'cold', ingredients: ['Amalfi Lemon', 'Simple Syrup', 'Brut Champagne'], garnish: 'Candied peel twist', color: 0xf4edcb, accent: 0xd4c166, note: 'Palate-cleansing frosted quenelle.' },
  { name: 'Dark Chocolate Mousse', category: 'Dessert', method: 'cold', ingredients: ['70% Valrhona', 'Espresso', 'Whipped Cream', 'Salt'], garnish: 'Cocoa nib tuile', color: 0x3d251b, accent: 0xd4a459, note: 'Light, intensely bitter, silk-textured finish.' },
  { name: 'Tiramisu Classico', category: 'Dessert', method: 'cold', ingredients: ['Mascarpone', 'Ladyfinger', 'Espresso', 'Marsala'], garnish: 'Valrhona cocoa dust', color: 0xe6d7bf, accent: 0x4f301e, note: 'Chilled layers balanced with sharp espresso.' },
  { name: 'Gnocchi al Pesto', category: 'Pasta & Risotto', method: 'range', ingredients: ['Potato Gnocchi', 'Genovese Basil', 'Pine Nut', 'Pecorino'], garnish: 'Whole basil leaf', color: 0x5c8c3f, accent: 0xebd7a7, note: 'Cloud-soft pillows glossed in bright mortar pesto.' },
  { name: 'Seared Asparagus & Egg', category: 'Vegetarian', method: 'range', ingredients: ['Green Asparagus', 'Organic Egg', 'Brown Butter', 'Chive'], garnish: 'Cracked white pepper', color: 0x55853b, accent: 0xedd168, note: 'Charred tips under trembling soft-poached egg.' },
  { name: 'Salmon Rillettes', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Poached Salmon', 'Smoked Salmon', 'Crème Fraîche', 'Dill'], garnish: 'Trout roe', color: 0xe38c70, accent: 0xd94826, note: 'Whipped rillettes served with warm toast.' },
  { name: 'Warm Gougères Gruyère', category: 'Amuse-Bouche', method: 'oven', ingredients: ['Choux Pastry', 'Aged Gruyère', 'Nutmeg', 'Butter'], garnish: 'Flaked sea salt', color: 0xd69f4b, accent: 0xf4dfaa, note: 'Airy Burgundian cheese puffs straight from oven.' },
  { name: 'Crispy Polenta Bites', category: 'Amuse-Bouche', method: 'fryer', ingredients: ['Bramata Cornmeal', 'Rosemary', 'Parmesan', 'Truffle'], garnish: 'Whipped lardo', color: 0xdcb448, accent: 0x5a7335, note: 'Crackling golden exterior with custardy center.' },
  { name: 'Tomato Consommé Jelly', category: 'Soup', method: 'cold', ingredients: ['Vine Tomato', 'Lemon Verbena', 'White Soy', 'Basil'], garnish: 'Golden olive oil', color: 0xd4a45c, accent: 0x4b7834, note: 'Crystal-clear clarified essence of ripe summer.' },
  { name: 'Roast Beet & Chèvre Tart', category: 'Hors d’Oeuvre', method: 'oven', ingredients: ['Red Beet', 'Puff Pastry', 'Goat Cheese', 'Walnut'], garnish: 'Micro sorrel', color: 0x8a2442, accent: 0xf2ece1, note: 'Flaky buttery tart crowned with caramelized beets.' },
  { name: 'Crunchy Chickpea Panisse', category: 'Sauce & Side', method: 'fryer', ingredients: ['Chickpea Flour', 'Olive Oil', 'Thyme', 'Garlic'], garnish: 'Saffron aioli', color: 0xd9af54, accent: 0xedd379, note: 'Provençal golden batons crisp outside.' },
  { name: 'Endive Roquefort Boats', category: 'Salad', method: 'cold', ingredients: ['Belgian Endive', 'Roquefort', 'Bartlett Pear', 'Walnut'], garnish: 'Honey thyme drop', color: 0xe3dcbe, accent: 0x4d5d6e, note: 'Bitter leaf contrasted with creamy blue cheese.' },
  { name: 'Potato Leek Potage', category: 'Soup', method: 'range', ingredients: ['Yukon Potato', 'Young Leek', 'Heavy Cream', 'Bay'], garnish: 'Crisp leek threads', color: 0xd6d2b6, accent: 0x628046, note: 'Velvety traditional French bistro soup.' },
  { name: 'Baked Brie en Croûte', category: 'Hors d’Oeuvre', method: 'oven', ingredients: ['Double-Cream Brie', 'Puff Pastry', 'Apricot Jam'], garnish: 'Toasted almonds', color: 0xd8a85c, accent: 0xc26e28, note: 'Warm oozing wheel wrapped in gilded pastry.' },
  { name: 'Oysters Mignonette', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Kumamoto Oysters', 'Champagne Vinegar', 'Shallot'], garnish: 'Crushed ice bed', color: 0xc9d0d6, accent: 0x993e52, note: 'Briny cold shells dressed with sharp pink shallot.' },
  { name: 'Shishito Peppers Blistered', category: 'Sauce & Side', method: 'range', ingredients: ['Shishito Pepper', 'Yuzu', 'Bonito Flake', 'Sea Salt'], garnish: 'Sesame seeds', color: 0x4f7836, accent: 0xc99c6d, note: 'High-heat wok blister with smoky snap.' },
  { name: 'Classic Panna Cotta', category: 'Dessert', method: 'cold', ingredients: ['Sweet Cream', 'Vanilla Pod', 'Gelatin', 'Berry Coulis'], garnish: 'Fresh raspberry', color: 0xf4eee4, accent: 0xb82442, note: 'Trembling delicate cream paired with tart berries.' },
  { name: 'Fried Sage & Pumpkin Ravioli', category: 'Pasta & Risotto', method: 'range', ingredients: ['Delicata Squash', 'Egg Pasta', 'Brown Butter', 'Sage'], garnish: 'Crisp sage leaf', color: 0xd88836, accent: 0x526e37, note: 'Nutty foaming butter glazes sweet autumn pasta.' },
  { name: 'Seared Zucchini Carpaccio', category: 'Vegetarian', method: 'cold', ingredients: ['Baby Zucchini', 'Pine Nut', 'Mint', 'Pecorino'], garnish: 'Lemon oil', color: 0x6ea64f, accent: 0xf0e8cb, note: 'Paper-thin ribbons dressed lightly to shine.' },
  { name: 'Saffron Mussel Chowder', category: 'Soup', method: 'range', ingredients: ['Mussels', 'Saffron', 'Fennel', 'Cream'], garnish: 'Pernod mist', color: 0xe6b94c, accent: 0x4f7838, note: 'Fragrant coastal broth warmed with fennel seed.' },
  { name: 'Caramelized Shallot Tartelette', category: 'Amuse-Bouche', method: 'oven', ingredients: ['Echalote', 'Shortcrust', 'Thyme', 'Sherry'], garnish: 'Chèvre rosette', color: 0x9e6338, accent: 0xede6d5, note: 'Slow-braised shallots tucked into crisp shell.' },
  { name: 'Crispy Artichoke Hearts', category: 'Vegetarian', method: 'fryer', ingredients: ['Baby Artichoke', 'Lemon', 'Garlic', 'Flour'], garnish: 'Truffle salt', color: 0xb8964f, accent: 0x546e38, note: 'Roman-style petal crunch with bright lemon dip.' },
  { name: 'Herb Butter Escargots', category: 'Hors d’Oeuvre', method: 'oven', ingredients: ['Burgundy Snails', 'Parsley Butter', 'Garlic', 'Pernod'], garnish: 'Crusty brioche', color: 0x467834, accent: 0xbfa064, note: 'Bubbling emerald butter perfumed with anise.' },
  { name: 'Apple Tarte Tatin', category: 'Dessert', method: 'oven', ingredients: ['Honeycrisp Apple', 'Caramel', 'Butter Pastry'], garnish: 'Crème fraîche', color: 0xb86828, accent: 0xf4ecd8, note: 'Inverted amber-glazed apples over crisp butter.' },
  { name: 'Vanilla Madeleine Warm', category: 'Dessert', method: 'oven', ingredients: ['Brown Butter', 'Honey', 'Lemon Zest', 'Flour'], garnish: 'Powdered sugar veil', color: 0xd9a85b, accent: 0xffffff, note: 'Shell-shaped cakes baked to golden hump.' },
  { name: 'Watermelon Feta Gazpacho', category: 'Salad', method: 'cold', ingredients: ['Seedless Melon', 'Sheep Feta', 'Basil', 'Lime'], garnish: 'Black sesame', color: 0xd9424b, accent: 0xf5f0e6, note: 'Crisp summer palate opener with saline bite.' },
  { name: 'Croque Monsieur Truffle', category: 'Amuse-Bouche', method: 'oven', ingredients: ['Pain de Mie', 'Jambon de Paris', 'Béchamel', 'Comté'], garnish: 'Shaved black truffle', color: 0xd8a85c, accent: 0x362e26, note: 'Broiled bubbling mornay blanket over tender ham.' },
  { name: 'Golden Potato Croquettes', category: 'Sauce & Side', method: 'fryer', ingredients: ['Ratatouille Potato', 'Gruyère', 'Nutmeg', 'Panko'], garnish: 'Chive crème', color: 0xd9a64c, accent: 0x557d38, note: 'Crisp bronze shell guarding silky mash.' },
];

const MEDIUM_SEEDS: RawRecipeSeed[] = [
  { name: 'Seared Hokkaido Scallops', category: 'Seafood', method: 'range', ingredients: ['U-10 Scallop', 'Cauliflower Purée', 'Pancetta', 'Caper'], garnish: 'Golden raisin glaze', color: 0xe6c38d, accent: 0xb84c28, note: 'Caramelized hard sear on translucent center.' },
  { name: 'Wild Mushroom Risotto', category: 'Pasta & Risotto', method: 'range', ingredients: ['Carnaroli Rice', 'Chanterelle', 'Porcini', 'Parmigiano'], garnish: 'Thyme foam', color: 0x997c52, accent: 0xe8dec2, note: 'Mantecato finish creates glossy flowing wave.' },
  { name: 'Duck Breast à l’Orange', category: 'Meat & Poultry', method: 'range', ingredients: ['Moulard Duck', 'Blood Orange', 'Grand Marnier', 'Honey'], garnish: 'Crisp orange segment', color: 0x9c3834, accent: 0xd97324, note: 'Rendered crackling skin over rosy medium-rare.' },
  { name: 'Herb-Crusted Rack of Lamb', category: 'Meat & Poultry', method: 'oven', ingredients: ['Colorado Lamb', 'Dijon', 'Mint', 'Brioche Crumb'], garnish: 'Rosemary jus', color: 0x733228, accent: 0x4b7834, note: 'Roasted hot with emerald parsley-mint crust.' },
  { name: 'Lobster Bisque Armagnac', category: 'Soup', method: 'range', ingredients: ['Maine Lobster', 'Armagnac', 'Tomato Paste', 'Cream'], garnish: 'Poached claw bite', color: 0xc95e36, accent: 0xf0e4c9, note: 'Roasted shells extracted for velvet depth.' },
  { name: 'Steak Frites au Poivre', category: 'Meat & Poultry', method: 'range', ingredients: ['Prime Bavette', 'Green Peppercorn', 'Cognac', 'Cream'], garnish: 'Allumette frites', color: 0x6e3226, accent: 0xd9b25e, note: 'Flambéed cognac cream glossing seared steak.' },
  { name: 'Crispy Skin Branzino', category: 'Seafood', method: 'range', ingredients: ['Mediterranean Bass', 'Fennel Bulb', 'Saffron', 'Olive'], garnish: 'Citrus beurre blanc', color: 0xd6b078, accent: 0xe6d899, note: 'Glass-crisp skin over flaky pearl flesh.' },
  { name: 'Truffle Agnolotti del Plin', category: 'Pasta & Risotto', method: 'range', ingredients: ['Veal Jus', 'Fontina', 'Black Truffle', 'Butter'], garnish: 'Sage emulsion', color: 0xbfa064, accent: 0x3b2c20, note: 'Pinched Piedmontese parcels burst with sauce.' },
  { name: 'Hamachi Crudo Yuzu', category: 'Seafood', method: 'cold', ingredients: ['Japanese Yellowtail', 'Yuzu Kosho', 'White Soy', 'Radish'], garnish: 'Finger lime pearls', color: 0xebbab0, accent: 0x6b9e42, note: 'Silky sashimi slices kissed with sharp citrus.' },
  { name: 'Foie Gras Torchon', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Grade A Foie', 'Sauternes', 'Quince Paste', 'Brioche'], garnish: 'Fleur de sel', color: 0xe6cfad, accent: 0x993828, note: 'Poached silk cylinder sliced cleanly warm-knife.' },
  { name: 'Tempura Soft-Shell Crab', category: 'Seafood', method: 'fryer', ingredients: ['Blue Crab', 'Rice Batter', 'Ponzu', 'Daikon'], garnish: 'Shiso leaf', color: 0xd99b42, accent: 0x4b7834, note: 'Airy blistered crust with sweet oceanic interior.' },
  { name: 'Crispy Duck Confit Hash', category: 'Meat & Poultry', method: 'oven', ingredients: ['Confit Duck Leg', 'Fingerling Potato', 'Shallot', 'Thyme'], garnish: 'Poached duck egg', color: 0x9c6230, accent: 0xedd15e, note: 'Shredded cured leg roasted until lacquered.' },
  { name: 'Saffron Seafood Paella', category: 'Pasta & Risotto', method: 'range', ingredients: ['Bomba Rice', 'Saffron', 'Langoustine', 'Clam'], garnish: 'Charred lemon wedge', color: 0xdca030, accent: 0xb83824, note: 'Caramelized socarrat crust formed at pan base.' },
  { name: 'Eggplant Miso Glazed', category: 'Vegetarian', method: 'oven', ingredients: ['Japanese Eggplant', 'White Miso', 'Mirin', 'Sake'], garnish: 'Toasted white sesame', color: 0x5c2e4f, accent: 0xd9a148, note: 'Blistered deeply under broiled sweet miso.' },
  { name: 'Hand-Cut Tuna Tartare', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Bluefin Akami', 'Avocado', 'Sesame Oil', 'Wasabi'], garnish: 'Nori crisp', color: 0xb82e36, accent: 0x6c9942, note: 'Cube-cut jewel tuna with cool avocado mousse.' },
  { name: 'Porcini Crusted Halibut', category: 'Seafood', method: 'oven', ingredients: ['Pacific Halibut', 'Porcini Dust', 'Parsnip', 'Barolo'], garnish: 'Chanterelle ragout', color: 0xe6dac5, accent: 0x734a2e, note: 'Earthy aromatic crust shielding pearly loin.' },
  { name: 'Squid Ink Tagliolini', category: 'Pasta & Risotto', method: 'range', ingredients: ['Cuttlefish Ink Pasta', 'Sea Urchin', 'Chili', 'Lemon'], garnish: 'Bottarga shaving', color: 0x24262b, accent: 0xd98026, note: 'Dramatic obsidian strands tossed in golden uni.' },
  { name: 'Veal Saltimbocca', category: 'Meat & Poultry', method: 'range', ingredients: ['Veal Scallopine', 'Prosciutto', 'Fresh Sage', 'Marsala'], garnish: 'Silky pan jus', color: 0xbfa078, accent: 0x547338, note: 'Crisp cured ham melded into tender veal.' },
  { name: 'Roasted Bone Marrow', category: 'Hors d’Oeuvre', method: 'oven', ingredients: ['Canoe-Cut Marrow', 'Parsley Salad', 'Caper', 'Shallot'], garnish: 'Grilled levain', color: 0xd9be8c, accent: 0x4b7534, note: 'Caramelized unctuous gold cut with bright herb.' },
  { name: 'Churros & Spiced Ganache', category: 'Dessert', method: 'fryer', ingredients: ['Choux Dough', 'Cinnamon Sugar', 'Dark Chocolate', 'Chili'], garnish: 'Orange zest', color: 0xbf8038, accent: 0x3b2218, note: 'Ridged golden crisp dipped into smoky chocolate.' },
  { name: 'Paris-Brest Hazelnut', category: 'Dessert', method: 'oven', ingredients: ['Choux Ring', 'Praline Mousseline', 'Piedmont Hazelnut'], garnish: 'Caramel shards', color: 0xc99c5b, accent: 0x734a28, note: 'Crowning bicycle wheel filled with nutty cream.' },
  { name: 'Black Cod Saikyo Yaki', category: 'Seafood', method: 'oven', ingredients: ['Sablefish', 'Kyoto Miso', 'Yuzu', 'Pickled Ginger'], garnish: 'Charred scallion', color: 0xe6bf78, accent: 0x587a36, note: 'Three-day marinated flake caramelized under heat.' },
  { name: 'Crispy Pork Belly Bao', category: 'Meat & Poultry', method: 'fryer', ingredients: ['Berkshire Belly', 'Hoisin', 'Cucumber', 'Scallion'], garnish: 'Crushed peanut', color: 0x994a28, accent: 0xf2ebd9, note: 'Flash-fried crackle nestled in pillowy bun.' },
  { name: 'Truffle Cauliflower Velouté', category: 'Soup', method: 'range', ingredients: ['Roasted Cauliflower', 'Aged Cheddar', 'Black Truffle'], garnish: 'Caramelized floret', color: 0xe8dfc8, accent: 0x3d3228, note: 'Silky roasted ivory accented by fragrant oil.' },
  { name: 'Braised Short Rib Ragu', category: 'Pasta & Risotto', method: 'range', ingredients: ['Beef Short Rib', 'Pappardelle', 'Chianti', 'Rosemary'], garnish: 'Aged Pecorino', color: 0x6e3528, accent: 0xebd096, note: 'Six-hour wine braise folded through wide ribbons.' },
  { name: 'Coq au Vin Blanc', category: 'Meat & Poultry', method: 'oven', ingredients: ['Heirloom Chicken', 'Riesling', 'Morel', 'Pearl Onion'], garnish: 'Tarragon leaves', color: 0xd9c28c, accent: 0x4b7834, note: 'Bright Alsatian twist on timeless braise.' },
  { name: 'Octopus Grilled Galician', category: 'Seafood', method: 'range', ingredients: ['Spanish Octopus', 'Smoked Paprika', 'Olive Oil', 'Potato'], garnish: 'Saffron aioli', color: 0x8f3836, accent: 0xc94226, note: 'Braised tender then blistered aggressively.' },
  { name: 'Sweet Pea & Mint Risotto', category: 'Pasta & Risotto', method: 'range', ingredients: ['Vialone Nano', 'English Pea', 'Mascarpone', 'Mint'], garnish: 'Pea tendril crown', color: 0x6ea64b, accent: 0xe8f0d8, note: 'Vibrant emerald grains kept sweet and bright.' },
  { name: 'Crab Cake Remoulade', category: 'Seafood', method: 'fryer', ingredients: ['Jumbo Lump Crab', 'Old Bay', 'Brioche', 'Tarragon'], garnish: 'Pickled fennel', color: 0xc99648, accent: 0xe8ddb0, note: 'Minimal binder celebrates sweet jumbo meat.' },
  { name: 'Beef Carpaccio Cipriani', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Prime Tenderloin', 'Parmigiano', 'Arugula', 'Mustard'], garnish: 'Truffle oil', color: 0xb83834, accent: 0xe8e0c2, note: 'Translucent ruby slices dressed with silky mayo.' },
  { name: 'Pistachio Crusted Lamb Loin', category: 'Meat & Poultry', method: 'oven', ingredients: ['Lamb Loin', 'Bronte Pistachio', 'Fig Jus', 'Polenta'], garnish: 'Thyme blossom', color: 0x5c803b, accent: 0x8a3228, note: 'Emerald nut mosaic over tender pink loin.' },
  { name: 'Lobster Ravioli Saffron', category: 'Pasta & Risotto', method: 'range', ingredients: ['Poached Lobster', 'Ricotta', 'Saffron Cream', 'Chive'], garnish: 'Caviar spoon', color: 0xe6b24c, accent: 0x2e2e36, note: 'Delicate sheets bursting with briny bisque.' },
  { name: 'Confit Tomato Tart Fine', category: 'Vegetarian', method: 'oven', ingredients: ['Heirloom Cherry', 'Mustard Puff', 'Thyme', 'Olive'], garnish: 'Basil essence', color: 0xc9422d, accent: 0x4b7834, note: 'Paper-thin crisp disc painted with sharp Dijon.' },
  { name: 'Warm Chocolate Fondant', category: 'Dessert', method: 'oven', ingredients: ['Dark Couverture', 'Farm Egg', 'Butter', 'Flour'], garnish: 'Tahitian vanilla ice', color: 0x382018, accent: 0xf4eee0, note: 'Eleven-minute bake guarantees liquid molten center.' },
  { name: 'Crispy Skin Trout Almondine', category: 'Seafood', method: 'range', ingredients: ['Rainbow Trout', 'Marcona Almond', 'Capers', 'Lemon'], garnish: 'Noisette butter', color: 0xc9a064, accent: 0x4d7334, note: 'Nutty toasted almonds shower sizzling fillet.' },
  { name: 'Smoked Duck Salad', category: 'Salad', method: 'cold', ingredients: ['Cold-Smoked Duck', 'Frisée', 'Hazelnut', 'Pomegranate'], garnish: 'Walnut vinaigrette', color: 0x8f3c38, accent: 0x5e8a3b, note: 'Curly bitter greens soften rich cured breast.' },
  { name: 'Beignets de Courgette', category: 'Vegetarian', method: 'fryer', ingredients: ['Zucchini', 'Herbed Batter', 'Ricotta', 'Mint'], garnish: 'Lemon blossom honey', color: 0xd9a84c, accent: 0x4d7536, note: 'Airy Riviera fritters served sizzling hot.' },
  { name: 'Mille-Feuille Napoleon', category: 'Dessert', method: 'oven', ingredients: ['Inverted Puff', 'Diplomat Cream', 'Vanilla Bean'], garnish: 'Marbled fondant icing', color: 0xd8b16a, accent: 0xf5efe2, note: 'Three caramelized sheets stacked cleanly.' },
  { name: 'Saffron Fennel Bouillon', category: 'Soup', method: 'range', ingredients: ['Saffron Threads', 'Fennel', 'Orange Peel', 'Cod'], garnish: 'Rouille crouton', color: 0xd9962b, accent: 0xc9482c, note: 'Golden sunlit broth infused gently.' },
  { name: 'Wild Mushroom Vol-au-Vent', category: 'Vegetarian', method: 'oven', ingredients: ['Puff Case', 'Morel', 'Madeira Cream', 'Chive'], garnish: 'Micro parsley', color: 0xd9b06c, accent: 0x5c3e26, note: 'Tall golden turret brimming with forest ragout.' },
  { name: 'Venison Loin Blackberry', category: 'Meat & Poultry', method: 'range', ingredients: ['Red Deer Loin', 'Blackberry Jus', 'Juniper', 'Celeriac'], garnish: 'Pine needle oil', color: 0x6b2628, accent: 0x3b1f36, note: 'Lean ruby game paired with tart dark berry.' },
  { name: 'Tempura Oyster Po-Boy', category: 'Seafood', method: 'fryer', ingredients: ['Kumamoto Oyster', 'Brioche', 'Pickled Shallot', 'Dill'], garnish: 'Caviar tartare', color: 0xc99648, accent: 0x4b7834, note: 'Plump briny bite in shatteringly light jacket.' },
  { name: 'Caramelized Endive Tatin', category: 'Vegetarian', method: 'oven', ingredients: ['Belgian Endive', 'Brown Butter', 'Thyme', 'Gruyère'], garnish: 'Orange zest', color: 0xc48b3c, accent: 0x5a7536, note: 'Bittersweet leaves glazed mahogany under pastry.' },
  { name: 'Roasted Quail Grape Jus', category: 'Meat & Poultry', method: 'oven', ingredients: ['Semi-Boneless Quail', 'Verjus', 'Concord Grape', 'Sage'], garnish: 'Pancetta crisp', color: 0xa66238, accent: 0x5e2845, note: 'Small glossy bird glossed in tart autumn grapes.' },
  { name: 'Uni & Egg Custard Chawanmushi', category: 'Amuse-Bouche', method: 'oven', ingredients: ['Dashi', 'Egg', 'Hokkaido Uni', 'Shiitake'], garnish: 'Mitsuba leaf', color: 0xe6ca8c, accent: 0xd97324, note: 'Steam-baked whisper custard of oceanic umami.' },
  { name: 'Crispy Skin Chicken Supreme', category: 'Meat & Poultry', method: 'range', ingredients: ['Frenched Breast', 'Morel Sauce', 'Pommes Purée', 'Chive'], garnish: 'Truffle jus ring', color: 0xd6a662, accent: 0x6e4a2b, note: 'Silky Robuchon potato anchors golden bird.' },
  { name: 'Ceviche Sea Bass Leche', category: 'Seafood', method: 'cold', ingredients: ['Wild Bass', 'Key Lime', 'Aji Amarillo', 'Red Onion'], garnish: 'Cancha corn', color: 0xe8e0c8, accent: 0xd96824, note: 'Electric tiger’s milk brightens pearly cubes.' },
  { name: 'Artichoke Barigoule', category: 'Vegetarian', method: 'range', ingredients: ['Violet Artichoke', 'White Wine', 'Pearl Onion', 'Mint'], garnish: 'Lardon crisp', color: 0x738a4e, accent: 0xe8dec2, note: 'Braised gently in fragrant Provençal broth.' },
  { name: 'Salted Caramel Religieuse', category: 'Dessert', method: 'oven', ingredients: ['Dual Choux', 'Caramel Crème', 'Dark Glaze', 'Gold Leaf'], garnish: 'Chantilly collar', color: 0x995a28, accent: 0xf4eee0, note: 'Architectural stacked pastry wearing caramel glaze.' },
  { name: 'Truffled Gnocchi Parisienne', category: 'Pasta & Risotto', method: 'oven', ingredients: ['Pâte à Choux', 'Comté', 'Black Truffle', 'Cream'], garnish: 'Chive blossom', color: 0xe3cf99, accent: 0x3b2e26, note: 'Light-as-air dumplings gratinéed golden.' },
];

const HARD_SEEDS: RawRecipeSeed[] = [
  { name: 'Classic Beef Wellington', category: 'Meat & Poultry', method: 'oven', ingredients: ['Prime Tenderloin', 'Mushroom Duxelles', 'Foie Gras', 'Puff Pastry'], garnish: 'Perigourdine Madeira jus', color: 0xbd8442, accent: 0x6b2824, note: 'Lattice-crusted showpiece carved pink at pass.' },
  { name: 'Lobster Thermidor', category: 'Seafood', method: 'oven', ingredients: ['Whole Maine Lobster', 'Cognac', 'Mustard Béchamel', 'Gruyère'], garnish: 'Chive & tarragon dust', color: 0xd96236, accent: 0xedd382, note: 'Gratinéed right inside ruby carapace shell.' },
  { name: 'Grand Marnier Soufflé', category: 'Dessert', method: 'oven', ingredients: ['Pastry Cream', 'Egg Whites', 'Orange Liqueur', 'Zest'], garnish: 'Crème anglaise pour', color: 0xe8b454, accent: 0xffffff, note: 'Serve immediately while crown rises sky-high.' },
  { name: 'Bouillabaisse Marseillaise', category: 'Soup', method: 'range', ingredients: ['Rouget', 'Rascasse', 'Saffron', 'Pernod'], garnish: 'Garlic rouille & crouton', color: 0xc95e28, accent: 0xe8cf7d, note: 'Authentic saffron fish stew emulsified vigorously.' },
  { name: 'Peking Duck Breast Lacquered', category: 'Meat & Poultry', method: 'oven', ingredients: ['Dry-Aged Duck', 'Maltose', 'Five-Spice', 'Star Anise'], garnish: 'Mandarin pancake & plum', color: 0x8f341c, accent: 0xd9a85b, note: 'Glass-lacquered amber skin over silky meat.' },
  { name: 'Dover Sole Meunière Whole', category: 'Seafood', method: 'range', ingredients: ['Wild Dover Sole', 'Cultured Butter', 'Lemon', 'Parsley'], garnish: 'Tableside filleted', color: 0xd9c296, accent: 0x4b7834, note: 'Foaming noisette butter bathed over pristine flatfish.' },
  { name: 'Squab en Croûte', category: 'Meat & Poultry', method: 'oven', ingredients: ['Royal Squab', 'Duck Liver Mousse', 'Truffle', 'Brioche'], garnish: 'Juniper game jus', color: 0xa66e38, accent: 0x5c2428, note: 'Delicate wild breast rested inside warm pastry.' },
  { name: 'Turbot with Champagne Beurre', category: 'Seafood', method: 'range', ingredients: ['Wild Turbot', 'Vintage Champagne', 'Caviar', 'Shallot'], garnish: 'Oscietra quenelle', color: 0xe6e0d2, accent: 0x26282e, note: 'Firm pearly fillet crowned in glistening caviar.' },
  { name: 'Black Truffle Consommé', category: 'Soup', method: 'range', ingredients: ['Double Beef Stock', 'Egg Raft', 'Périgord Truffle', 'Madeira'], garnish: 'Puff pastry dome', color: 0x6e3e1e, accent: 0xd8a85c, note: 'Clarified through crystal raft under golden lid.' },
  { name: 'Crispy Suckling Pig Pressé', category: 'Meat & Poultry', method: 'fryer', ingredients: ['Slow-Braised Pig', 'Apple Purée', 'Mustard Seed', 'Sage'], garnish: 'Calvados reduction', color: 0xb87030, accent: 0xd9b86c, note: 'Pressed overnight then fried to roaring crackle.' },
  { name: 'Tournedos Rossini', category: 'Meat & Poultry', method: 'range', ingredients: ['Filet Mignon', 'Seared Foie Gras', 'Black Truffle', 'Madeira'], garnish: 'Toasted brioche disc', color: 0x5e2824, accent: 0xc99c54, note: 'Opulent triple stack glistening in truffle jus.' },
  { name: 'Saffron Scallop Mousseline', category: 'Seafood', method: 'oven', ingredients: ['Scallop Force', 'Heavy Cream', 'Langoustine', 'Saffron'], garnish: 'Americaine sauce', color: 0xe8c47a, accent: 0xc9522e, note: 'Ultra-light quenelle poached inside water bath.' },
  { name: 'Chocolate Soufflé Valrhona', category: 'Dessert', method: 'oven', ingredients: ['Guanaja 70%', 'Egg Whites', 'Espresso', 'Butter'], garnish: 'Cacao nib ice cream', color: 0x3b2218, accent: 0xd9b26e, note: 'Precision bake delivers airy bittersweet cloud.' },
  { name: 'Tempura Langoustine Tail', category: 'Seafood', method: 'fryer', ingredients: ['Scottish Langoustine', 'Ice Batter', 'Yuzu Curd', 'Shiso'], garnish: 'Edible marigold', color: 0xe6ab52, accent: 0xf0e0a8, note: 'Sweet translucent tail encased in lace crunch.' },
  { name: 'Rabbit Ballotines Mustard', category: 'Meat & Poultry', method: 'oven', ingredients: ['Saddle of Rabbit', 'Pancetta', 'Tarragon', 'Whole-Grain'], garnish: 'Morel cream ring', color: 0xd6b888, accent: 0x4f7836, note: 'Rolled tightly in caul fat for even blush.' },
  { name: 'Lièvre à la Royale', category: 'Meat & Poultry', method: 'oven', ingredients: ['Wild Hare', 'Red Wine', 'Foie Gras', 'Blood Liaison'], garnish: 'Dark velvet sauce', color: 0x4a1f24, accent: 0x993828, note: 'Ancient aristocratic braise glossy as mirror.' },
  { name: 'Roulade of Sole & Salmon', category: 'Seafood', method: 'range', ingredients: ['Sole Fillet', 'Scottish Salmon', 'Spinach', 'Vermouth'], garnish: 'Salmon roe pearls', color: 0xe38a70, accent: 0x4b7834, note: 'Pinwheel swirl poached gently at 72°C.' },
  { name: 'Croquembouche Mini Tower', category: 'Dessert', method: 'oven', ingredients: ['Choux Puffs', 'Crème Pâtissière', 'Spun Amber Sugar'], garnish: 'Golden caramel veil', color: 0xc98c38, accent: 0xf5ecd5, note: 'Hand-spun caramel threads bind crisp tower.' },
  { name: 'White Asparagus Hollandaise', category: 'Vegetarian', method: 'range', ingredients: ['Loire White Asparagus', 'Clarified Butter', 'Lemon', 'Chive'], garnish: 'Truffle vinaigrette', color: 0xf0ead6, accent: 0xe6c862, note: 'Peel-perfect ivory spears under silky emulsion.' },
  { name: 'Veal Sweetbreads Grenobloise', category: 'Meat & Poultry', method: 'fryer', ingredients: ['Blanched Sweetbread', 'Caper', 'Lemon Segment', 'Crouton'], garnish: 'Brown butter foam', color: 0xc9964e, accent: 0x547834, note: 'Crisp caramelized crust over creamy center.' },
  { name: 'Oyster & Caviar Sabayon', category: 'Amuse-Bouche', method: 'oven', ingredients: ['Gillardeau Oyster', 'Champagne Sabayon', 'Oscietra'], garnish: 'Sea fennel', color: 0xe6d699, accent: 0x26282e, note: 'Torched airy foam crowns warm briny shell.' },
  { name: 'Smoked Eel & Foie Mille-Feuille', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Dutch Eel', 'Foie Terrine', 'Green Apple', 'Port'], garnish: 'Micro shiso', color: 0x73563c, accent: 0x99b854, note: 'Silky pressed strata cut with sharp granny smith.' },
  { name: 'Duck Liver Raviolo Uovo', category: 'Pasta & Risotto', method: 'range', ingredients: ['Egg Yolk', 'Duck Liver', 'Sage Butter', 'Parmigiano'], garnish: 'Fresh black truffle', color: 0xd9a84c, accent: 0x4b7534, note: 'Single giant parcel yields liquid golden yolk.' },
  { name: 'Pigeon Bastilla Spiced', category: 'Meat & Poultry', method: 'oven', ingredients: ['Braised Pigeon', 'Warka Pastry', 'Almond', 'Cinnamon'], garnish: 'Icing sugar lattice', color: 0xc98c42, accent: 0xede6d5, note: 'Savory-sweet Moroccan-French crisp dome.' },
  { name: 'Caviar & Potato Pavé', category: 'Amuse-Bouche', method: 'fryer', ingredients: ['Compressed Potato', 'Crème Fraîche', 'Imperial Caviar'], garnish: 'Chive baton', color: 0xc99a4c, accent: 0x22252b, note: 'Thousand-layer crisp block topped cold caviar.' },
  { name: 'Whole Baked Sea Bass Salt Crust', category: 'Seafood', method: 'oven', ingredients: ['Loup de Mer', 'Sea Salt', 'Egg White', 'Fennel'], garnish: 'Flambéed fennel oil', color: 0xe8e6df, accent: 0x5c803b, note: 'Cracked tableside to release herb steam.' },
  { name: 'Venison Pithivier', category: 'Meat & Poultry', method: 'oven', ingredients: ['Venison Loin', 'Savoy Cabbage', 'Duck Liver', 'Puff'], garnish: 'Port reduction', color: 0xb87e38, accent: 0x521e28, note: 'Sculpted sunburst pie reveals concentric rings.' },
  { name: 'Truffle Tortellini in Brodo', category: 'Soup', method: 'range', ingredients: ['Capon Broth', 'Black Truffle', 'Mortadella', 'Parmigiano'], garnish: 'Golden fat pearls', color: 0xd9b86c, accent: 0x3b2e26, note: 'Tiny handmade rings bobbing in clear elixir.' },
  { name: 'Hazelnut Opera Gâteau', category: 'Dessert', method: 'oven', ingredients: ['Almond Joconde', 'Espresso Syrup', 'Ganache', 'Gold'], garnish: 'Mirror glaze sheet', color: 0x422618, accent: 0xd4a448, note: 'Six razor-straight alternating layers.' },
  { name: 'Langoustine Tartare & Consommé', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Raw Langoustine', 'Green Tomato Water', 'Dill Oil'], garnish: 'Crisp tapioca', color: 0xe8b29c, accent: 0x54853c, note: 'Jewel-sweet shellfish in crystal garden broth.' },
  { name: 'Crispy Frog Legs Persillade', category: 'Hors d’Oeuvre', method: 'fryer', ingredients: ['Frog Legs', 'Garlic Cream', 'Parsley Purée', 'Lemon'], garnish: 'Puffed garlic chip', color: 0xc9a04c, accent: 0x3e7532, note: 'Feather-light crisp legs painted emerald.' },
  { name: 'Herb-Stuffed Capon Roulade', category: 'Meat & Poultry', method: 'oven', ingredients: ['Bresse Capon', 'Truffle Butter', 'Morels', 'Vin Jaune'], garnish: 'Velouté ribbon', color: 0xe0c082, accent: 0x735228, note: 'Succulent poached and seared noble bird.' },
  { name: 'Caramelized Banana Mille-Feuille', category: 'Dessert', method: 'oven', ingredients: ['Filo Layers', 'Rum Caramel', 'Passion Fruit', 'Tonka'], garnish: 'Gold sugar cage', color: 0xc98a38, accent: 0xf2d95c, note: 'Tropical acid slices through crisp butter.' },
  { name: 'Lobster Coral Risotto', category: 'Pasta & Risotto', method: 'range', ingredients: ['Acquerello Rice', 'Lobster Coral', 'Champagne', 'Butter'], garnish: 'Butter-poached tail', color: 0xd96838, accent: 0xf2df99, note: 'Luminous vermilion grains steeped in sea sweetness.' },
  { name: 'Pheasant Breast Chanterelle', category: 'Meat & Poultry', method: 'range', ingredients: ['Wild Pheasant', 'Chanterelle', 'Calvados', 'Celeriac'], garnish: 'Crispy sage', color: 0xb8763c, accent: 0xd99b2e, note: 'Brushed in cider glaze for glowing autumn tone.' },
  { name: 'Cured Egg Yolk Carbonara Foam', category: 'Pasta & Risotto', method: 'range', ingredients: ['Spaghettoni', 'Guanciale', 'Siphon Foam', 'Pecorino'], garnish: 'Grated cured yolk', color: 0xe8d082, accent: 0x8f3428, note: 'Classic Roman dish elevated with warm mousse.' },
  { name: 'Braised Ox Cheek Périgord', category: 'Meat & Poultry', method: 'oven', ingredients: ['Beef Cheek', 'Black Truffle', 'Cahors Wine', 'Shallot'], garnish: 'Parsnip crisp', color: 0x4f241f, accent: 0xd9be8c, note: 'Fork-tender velvet lacquered in reduced wine.' },
  { name: 'Artichoke & Truffle Cappelletti', category: 'Vegetarian', method: 'range', ingredients: ['Violet Artichoke', 'Parmigiano Cream', 'Black Truffle'], garnish: 'Roasted sunchoke', color: 0xe3d6b0, accent: 0x4a3826, note: 'Folded hats bathed in roasted root infusion.' },
  { name: 'Baked Alaska Flambé', category: 'Dessert', method: 'oven', ingredients: ['Pistachio Sponge', 'Berry Sorbet', 'Italian Meringue', 'Rum'], garnish: 'Torched peak swirls', color: 0xf5efe6, accent: 0x6ea85b, note: 'Blazing warm meringue shields frozen heart.' },
  { name: 'Crispy Quail Egg Nest', category: 'Amuse-Bouche', method: 'fryer', ingredients: ['Kataifi Pastry', 'Quail Egg', 'Truffle', 'Pancetta'], garnish: 'Chive spear', color: 0xd9a84c, accent: 0xfff5d6, note: 'Shredded nest reveals runny golden gem.' },
  { name: 'Wagyu Ribeye Cap Tataki', category: 'Meat & Poultry', method: 'range', ingredients: ['A5 Miyazaki', 'Black Garlic', 'Pickled Wasabi', 'Tare'], garnish: 'Smoked flaky salt', color: 0x8f2e30, accent: 0x2a2426, note: 'Kissed by blistering flame for marbled melt.' },
  { name: 'Saffron Bouillabaisse Terrine', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Rockfish', 'Saffron Aspic', 'Fennel', 'Rouille'], garnish: 'Borage flower', color: 0xd98830, accent: 0x5478a8, note: 'Architectural stained-glass slice of Marseille.' },
  { name: 'Morel & Asparagus Fricassee', category: 'Vegetarian', method: 'range', ingredients: ['Wild Morels', 'Green Asparagus', 'Vin Jaune', 'Cream'], garnish: 'Gold toast point', color: 0x735238, accent: 0x588c38, note: 'Honeycombed fungi drink up nutty Jura wine.' },
  { name: 'Saint-Honoré Caramel', category: 'Dessert', method: 'oven', ingredients: ['Puff Base', 'Caramel Choux', 'Chiboust Cream', 'Vanilla'], garnish: 'Amber dip shine', color: 0xc98c38, accent: 0xf5eedb, note: 'Patron saint of Parisian patisserie craft.' },
  { name: 'Cold-Smoked Sturgeon', category: 'Seafood', method: 'cold', ingredients: ['White Sturgeon', 'Horseradish', 'Dill Gel', 'Cucumber'], garnish: 'Golden trout roe', color: 0xd8c8b6, accent: 0x4b7834, note: 'Hickory-kissed firmness paired sharp root.' },
  { name: 'Stuffed Zucchini Blossom Mousse', category: 'Vegetarian', method: 'fryer', ingredients: ['Squash Flower', 'Truffle Mousse', 'Saffron Sauce'], garnish: 'Micro basil', color: 0xe6a83c, accent: 0x5c803b, note: 'Delicate petal vessel crisped in seconds.' },
  { name: 'Roasted Saddle of Lamb Mint', category: 'Meat & Poultry', method: 'oven', ingredients: ['Whole Lamb Saddle', 'Spinach Mousse', 'Mint Oil'], garnish: 'Crispy sweetbread', color: 0x8f342c, accent: 0x427836, note: 'Carved across loin for jewel-like spiral.' },
  { name: 'Gnocchi Sardi with Sea Urchin', category: 'Pasta & Risotto', method: 'range', ingredients: ['Hand-Rolled Malloreddus', 'Santa Barbara Uni', 'Saffron'], garnish: 'Lemon thyme', color: 0xd97828, accent: 0x4b7534, note: 'Ridge-pressed shells catch creamy ocean butter.' },
  { name: 'Sunchoke & Truffle Mille-Feuille', category: 'Vegetarian', method: 'oven', ingredients: ['Jerusalem Artichoke', 'Black Truffle', 'Brown Butter'], garnish: 'Hazelnut crumble', color: 0xc9a870, accent: 0x3b2c20, note: 'Paper-thin roasted leaves stacked tight.' },
  { name: 'Kouign-Amann Citrus Glaze', category: 'Dessert', method: 'oven', ingredients: ['Laminated Dough', 'Salted Butter', 'Sugar', 'Yuzu'], garnish: 'Candied kumquat', color: 0xb87028, accent: 0xe8b848, note: 'Caramelized Breton layers shatter loudly.' },
];

const MASTER_SEEDS: RawRecipeSeed[] = [
  { name: 'Oysters & Pearls (Signature)', category: 'Amuse-Bouche', method: 'range', ingredients: ['Tapioca Sabayon', 'Island Creek Oyster', 'Imperial Caviar'], garnish: '24k gold dust', color: 0xf2ebd4, accent: 0x24262b, note: 'Silky pearl tapioca warmed gently beneath caviar.' },
  { name: 'Loup de Mer in Puff Scales', category: 'Seafood', method: 'oven', ingredients: ['Wild Sea Bass', 'Potato Scales', 'Choron Sauce', 'Saffron'], garnish: 'Tarragon emulsion', color: 0xd9a85c, accent: 0xc95432, note: 'Hand-shingled crisp scales shield tender fish.' },
  { name: 'Poularde en Vessie', category: 'Meat & Poultry', method: 'oven', ingredients: ['Bresse Chicken', 'Black Truffle', 'Madeira', 'Morels'], garnish: 'Table-cut supreme', color: 0xe0c080, accent: 0x4f3828, note: 'Classic Lyon poached masterpiece bathed in aroma.' },
  { name: 'Caneton à la Presse', category: 'Meat & Poultry', method: 'range', ingredients: ['Rouen Duck', 'Cognac', 'Red Burgundy', 'Pressed Jus'], garnish: 'Celeriac dauphinoise', color: 0x6e2424, accent: 0xd9b86c, note: 'Silver-pressed sauce glossy as obsidian.' },
  { name: 'White Truffle Risotto Acquerello', category: 'Pasta & Risotto', method: 'range', ingredients: ['Aged Carnaroli', 'Alba White Truffle', 'Parmigiano 36m'], garnish: 'Tableside truffle rain', color: 0xebe0c0, accent: 0xb89a64, note: 'Pure luxury of aged grain and fragrant Alba.' },
  { name: 'Soufflé de Homard Nantua', category: 'Seafood', method: 'oven', ingredients: ['Blue Lobster', 'Crayfish Butter', 'Egg Whites', 'Brandy'], garnish: 'Nantua velvet pour', color: 0xe68c4c, accent: 0xc94228, note: 'Trembling shellfish cloud crowned coral sauce.' },
  { name: 'A5 Wagyu Beef Wellington Gold', category: 'Meat & Poultry', method: 'oven', ingredients: ['Kobe Tenderloin', 'Perigord Truffle', 'Foie', 'Brioche'], garnish: 'Black garlic bordelaise', color: 0xbd8438, accent: 0x3b1c1e, note: 'Marbled beef locked in precision lattice.' },
  { name: 'Consommé Célestine Imperial', category: 'Soup', method: 'range', ingredients: ['Clarified Pheasant', 'Truffle Crepe', 'Madeira', 'Gold'], garnish: 'Julienne herbs', color: 0x8f5824, accent: 0xe8c468, note: 'Three-stage clarification yields mirror clarity.' },
  { name: 'Tempura Sea Urchin & Shiso', category: 'Seafood', method: 'fryer', ingredients: ['Bafun Uni', 'Green Shiso', 'Ice Flour', 'Sudachi'], garnish: 'Hinoki smoke', color: 0xe68828, accent: 0x4b7834, note: 'Molten cold-warm ocean luxury inside lace leaf.' },
  { name: 'Gargouillou of Young Vegetables', category: 'Vegetarian', method: 'range', ingredients: ['38 Micro Herbs', 'Flower Petals', 'Warm Butter', 'Lardo'], garnish: 'Edible garden plate', color: 0x5c8c38, accent: 0xd9808c, note: 'Chromatic mosaic composed one leaf at a time.' },
  { name: 'Chocolate Sphere Smoked Hazelnut', category: 'Dessert', method: 'oven', ingredients: ['Tempered Guanaja', 'Praline Feuilletine', 'Warm Caramel'], garnish: 'Tableside melt pour', color: 0x382018, accent: 0xd9a848, note: 'Thin dark globe collapses under hot caramel.' },
  { name: 'King Crab Galette Yuzu', category: 'Seafood', method: 'range', ingredients: ['Alaskan King Crab', 'Yuzu Sabayon', 'Sea Asparagus'], garnish: 'Caviar ring', color: 0xe69c78, accent: 0x4b7834, note: 'Sweet steamed legs framed in glossy citrus.' },
  { name: 'Truffle Brioche Feuilletée', category: 'Amuse-Bouche', method: 'oven', ingredients: ['Laminated Brioche', 'Black Truffle Butter', 'Salt'], garnish: 'Shaved Périgord', color: 0xc99648, accent: 0x3b2c20, note: '128 paper-thin butter layers spiral open.' },
  { name: 'Langoustine Royale Crudo', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Breton Langoustine', 'Osetra Caviar', 'Finger Lime'], garnish: 'White peach oil', color: 0xebd0c0, accent: 0xd9a83c, note: 'Chilled sea glass delicacy of pure purity.' },
  { name: 'Crispy Veal Brain Grenobloise', category: 'Meat & Poultry', method: 'fryer', ingredients: ['Veal Brain', 'Brown Butter', 'Caper Berry', 'Lemon'], garnish: 'Puffed buckwheat', color: 0xc9a054, accent: 0x4d7334, note: 'Custardy interior veiled in golden whisper.' },
  { name: 'Artichoke Soup Black Truffle', category: 'Soup', method: 'oven', ingredients: ['Poivrade Artichoke', 'Truffle Brioche', 'Parmigiano'], garnish: 'Sealed clay pot', color: 0xd9cfa8, accent: 0x3b2c20, note: 'Cracked open tableside to perfume whole room.' },
  { name: 'Saddle of Hare Royale Gold', category: 'Meat & Poultry', method: 'oven', ingredients: ['Wild Hare', 'Foie Gras', 'Black Truffle', 'Cacao'], garnish: 'Grand Veneur gloss', color: 0x4f1e24, accent: 0xd9a848, note: 'Complex bitter-sweet gloss coats ruby meat.' },
  { name: 'Glass Sugar Apple Blown', category: 'Dessert', method: 'oven', ingredients: ['Isomalt Shell', 'Apple Espuma', 'Cider Granita', 'Vanilla'], garnish: 'Golden leaf stem', color: 0xc94238, accent: 0xf2ebd9, note: 'Hand-blown crisp orb shattered with spoon.' },
  { name: 'Hokkaido Scallop & White Truffle', category: 'Seafood', method: 'range', ingredients: ['Live Scallop', 'Celery Root', 'Alba Truffle', 'Champagne'], garnish: 'Seaweed butter', color: 0xe6d6b8, accent: 0xb89a5c, note: 'Perfection of heat timing on naked shellfish.' },
  { name: 'Crispy Suckling Lamb Neck', category: 'Meat & Poultry', method: 'fryer', ingredients: ['Confit Lamb Neck', 'Pistachio', 'Mint', 'Black Garlic'], garnish: 'Lamb essence glaze', color: 0x8f562e, accent: 0x54803b, note: 'Melt-away tenderness inside crackling shell.' },
  { name: 'Chartreuse of Partridges', category: 'Meat & Poultry', method: 'oven', ingredients: ['Grey Partridge', 'Savoy Cabbage', 'Carrot', 'Turnip'], garnish: 'Truffle Madeira jus', color: 0x6ea048, accent: 0xd98c38, note: 'Architectural vegetable mosaic mold.' },
  { name: 'Imperial Caviar Parfait', category: 'Amuse-Bouche', method: 'cold', ingredients: ['Beluga Hybrid', 'Smoked Egg Mousse', 'Blini', 'Dill'], garnish: 'Mother-of-pearl spoon', color: 0x2a2c33, accent: 0xe8d5a8, note: 'Cool velvet mousse crowns crisp buckwheat.' },
  { name: 'Abalone Butter-Poached', category: 'Seafood', method: 'range', ingredients: ['California Abalone', 'Seaweed Butter', 'Sake', 'Liver'], garnish: 'Lime zest snow', color: 0xd9c298, accent: 0x3b6e32, note: 'Tender slow-poach finished in umami liver sauce.' },
  { name: 'Bluefin Otoro Smoked Hay', category: 'Seafood', method: 'range', ingredients: ['Belly Tuna', 'Organic Hay Smoke', 'White Soy', 'Wasabi'], garnish: 'Crispy rice', color: 0xd96868, accent: 0xf2e8d5, note: 'Fragrant meadow smoke kissed onto silk fat.' },
  { name: 'Pressed Lobster & Peach Salad', category: 'Salad', method: 'cold', ingredients: ['Blue Lobster', 'White Peach', 'Verbena', 'Almond'], garnish: 'Elderflower jelly', color: 0xe68868, accent: 0xf2d9b8, note: 'Floral summer jewel suspended cleanly.' },
  { name: 'Bresse Pigeon & Beet Lacquer', category: 'Meat & Poultry', method: 'oven', ingredients: ['Bresse Squab', 'Fermented Beet', 'Blackberry', 'Thyme'], garnish: 'Crispy leg bone', color: 0x731f34, accent: 0xd9a85b, note: 'Crimson mirror finish over rosy breast.' },
  { name: 'Porcini Macaron & Foie', category: 'Amuse-Bouche', method: 'oven', ingredients: ['Almond Meringue', 'Porcini Dust', 'Duck Liver', 'Port'], garnish: 'Gold flake', color: 0x8f6b4c, accent: 0x521e28, note: 'Savory bite blurring patisserie and garde-manger.' },
  { name: 'Crisp Tripe & Caviar Lyonnaise', category: 'Hors d’Oeuvre', method: 'fryer', ingredients: ['Braised Tripe', 'Mustard', 'Chive', 'Oscietra'], garnish: 'Sherry vinegar cloud', color: 0xc99c58, accent: 0x2a2c33, note: 'Daring textural contrast with pure brine.' },
  { name: 'Saffron Turbot Soufflé Pie', category: 'Seafood', method: 'oven', ingredients: ['Wild Turbot', 'Saffron Mousse', 'Puff Crust', 'Caviar'], garnish: 'Champagne beurre', color: 0xd9a848, accent: 0xebe6d5, note: 'Golden domed pie hiding steaming oceanic cream.' },
  { name: 'Wagyu Ribeye Bone-In Ember', category: 'Meat & Poultry', method: 'range', ingredients: ['Dry-Aged Wagyu', 'Bincho Charcoal', 'Black Truffle', 'Shallot'], garnish: 'Bone marrow jus', color: 0x5c2424, accent: 0xd9a84c, note: 'Rested thrice for edge-to-edge ruby perfection.' },
  { name: 'White Chocolate Yuzu Dome', category: 'Dessert', method: 'cold', ingredients: ['Ivoire Ganache', 'Yuzu Curd', 'Matcha Sponge', 'Sable'], garnish: 'Silver leaf', color: 0xf4eee0, accent: 0x739c42, note: 'Mirror-glazed orb balances rich and electric.' },
  { name: 'Quail & Truffle Terrine', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Wild Quail', 'Foie Gras', 'Pistachio', 'Armagnac'], garnish: 'Fig compote', color: 0x997054, accent: 0x5a7e38, note: 'Four-day pressed mosaic sliced paper-sharp.' },
  { name: 'Black Truffle Ice Cream', category: 'Dessert', method: 'cold', ingredients: ['Cream Anglaise', 'Fresh Périgord', 'Honey', 'Salt'], garnish: 'Brioche tuile', color: 0xebe0cc, accent: 0x3b2c20, note: 'Earthy fragrance turned velvet frozen finale.' },
  { name: 'Bouillabaisse Foam & Sea Bass', category: 'Seafood', method: 'range', ingredients: ['Line-Caught Bass', 'Saffron Air', 'Rouille', 'Fennel'], garnish: 'Crisp fish skin', color: 0xd99038, accent: 0xe8d59c, note: 'Classic Riviera stew reconstructed weightless.' },
  { name: 'Morel Stuffed with Chicken Mousse', category: 'Meat & Poultry', method: 'oven', ingredients: ['Giant Morels', 'Bresse Mousse', 'Vin Jaune', 'Cream'], garnish: 'Gold chanterelle', color: 0x5e3e28, accent: 0xe8cf8c, note: 'Every wild cavern piped full of silky mousse.' },
  { name: 'Smoked Quail Egg & Ossetra', category: 'Amuse-Bouche', method: 'range', ingredients: ['Soft Quail Egg', 'Cherrywood Smoke', 'Ossetra', 'Chive'], garnish: 'Glass cloche lift', color: 0xf2ebd9, accent: 0x26282e, note: 'Smoke swirls free at the moment of serving.' },
  { name: 'Truffle Fettuccine Parmigiano Wheel', category: 'Pasta & Risotto', method: 'range', ingredients: ['Hand-Cut Egg Pasta', 'Aged Wheel', 'Alba Truffle'], garnish: 'Crackling pepper', color: 0xe8d49c, accent: 0x362c22, note: 'Tossed directly inside hollowed cheese monument.' },
  { name: 'Crispy Pig Ear & Scallop', category: 'Hors d’Oeuvre', method: 'fryer', ingredients: ['Cured Pig Ear', 'U-10 Scallop', 'Apple', 'Caper'], garnish: 'Tarragon oil', color: 0xc99c58, accent: 0xe8c48c, note: 'Audacious surf-and-turf play of crunch and silk.' },
  { name: 'Braised Abalone & Sea Cucumber', category: 'Seafood', method: 'range', ingredients: ['Dried Abalone', 'Katsuobushi', 'Aged Soy', 'Ginger'], garnish: 'Choy sum crown', color: 0x6e4c2e, accent: 0x4b7834, note: 'Seven-day hydration builds haunting depth.' },
  { name: 'Cèpe & Foie Gras Royal', category: 'Soup', method: 'oven', ingredients: ['Porcini Custard', 'Duck Liver', 'Double Consommé'], garnish: 'Shaved fresh cèpe', color: 0x8f6e48, accent: 0xebd8b8, note: 'Forest custard floats beneath shimmering broth.' },
  { name: 'Caramelized Shallot & Caviar Tart', category: 'Amuse-Bouche', method: 'oven', ingredients: ['Micro Tartlet', 'Shallot Jam', 'Crème', 'Beluga'], garnish: 'Gold leaf speck', color: 0x8f562e, accent: 0x26282e, note: 'One-bite explosion of sweet, crisp, and salt.' },
  { name: 'Mille-Feuille of Lobster & Mango', category: 'Hors d’Oeuvre', method: 'cold', ingredients: ['Poached Lobster', 'Alphonso Mango', 'Vanilla Oil'], garnish: 'Crisp ginger tuile', color: 0xe68838, accent: 0xf2cf4c, note: 'Perfumed tropical fruit highlights cold shellfish.' },
  { name: 'Roast Roe Deer Grand Veneur', category: 'Meat & Poultry', method: 'oven', ingredients: ['Roe Saddle', 'Currant Jelly', 'Poivrade', 'Juniper'], garnish: 'Chestnut purée', color: 0x5c1e28, accent: 0x996e42, note: 'Classic hunt-season lacquer shining deep ruby.' },
  { name: 'Soufflé Glacé Chartreuse', category: 'Dessert', method: 'cold', ingredients: ['Green Chartreuse', 'Italian Meringue', 'Cream', 'Mint'], garnish: 'Pistachio tuile', color: 0x8fb86c, accent: 0xf5efe2, note: 'Herbal Alpine liqueur frozen light as breath.' },
  { name: 'Golden Egg Truffle Croustillant', category: 'Amuse-Bouche', method: 'fryer', ingredients: ['Soft Farm Egg', 'Gold Leaf', 'Truffle', 'Brioche'], garnish: 'Champagne foam', color: 0xd9a83c, accent: 0xffffff, note: 'Liquid center erupts from gleaming crust.' },
  { name: 'Wild Salmon Koulibiac', category: 'Seafood', method: 'oven', ingredients: ['King Salmon', 'Mushroom', 'Egg', 'Rice', 'Puff'], garnish: 'Beurre Nantais', color: 0xc98c42, accent: 0xe38870, note: 'Grand Imperial pie sliced to reveal layered art.' },
  { name: 'Veal Rack Orloff', category: 'Meat & Poultry', method: 'oven', ingredients: ['Whole Veal Rack', 'Soubise', 'Truffle', 'Mornay'], garnish: 'Perigord sauce', color: 0xe0c89c, accent: 0x734a2e, note: 'Interleaved truffle slices under golden crown.' },
  { name: 'Saffron Rosewater Panna Cotta', category: 'Dessert', method: 'cold', ingredients: ['Persian Saffron', 'Damask Rose', 'Pistachio', 'Honey'], garnish: 'Gold sugar strand', color: 0xe8b848, accent: 0x6ea048, note: 'Fragrant silken dome of golden elegance.' },
  { name: 'Maison Verre Tasting Finale', category: 'Dessert', method: 'oven', ingredients: ['70% Chocolate', 'Salted Caramel', 'Vanilla Bean', 'Pear'], garnish: 'Spun sugar halo', color: 0x4a2c1e, accent: 0xd9a848, note: 'Our flagship signature plated in five parts.' },
  { name: 'Chef’s Grand Symphony Platter', category: 'Meat & Poultry', method: 'range', ingredients: ['A5 Wagyu', 'Blue Lobster', 'Alba Truffle', 'Caviar'], garnish: 'Gold Madeira reduction', color: 0x732828, accent: 0xe8b848, note: 'Pinnacle three-star creation uniting land and sea.' },
];

function buildSteps(method: CookMethod, difficulty: Difficulty): StationId[] {
  if (method === 'cold') {
    return difficulty === 'Easy'
      ? ['pantry', 'prep', 'plating', 'pass']
      : ['pantry', 'prep', 'plating', 'pass'];
  }
  return ['pantry', 'prep', method, 'plating', 'pass'];
}

function createTierRecipes(
  seeds: RawRecipeSeed[],
  difficulty: Difficulty,
  startId: number,
  cookTimeRange: [number, number],
  chopRange: [number, number],
  priceRange: [number, number],
  patienceRange: [number, number]
): Recipe[] {
  return seeds.map((s, idx) => {
    const t = idx / Math.max(1, seeds.length - 1);
    const lerp = (a: number, b: number) => a + (b - a) * (0.3 + 0.7 * ((idx * 37) % 100) / 100);
    const tempMap: Record<CookMethod, number> = {
      range: Math.round(185 + t * 45),
      oven: Math.round(175 + t * 65),
      fryer: Math.round(168 + t * 22),
      cold: 4,
    };
    const cookTimeSec =
      s.method === 'cold'
        ? 0
        : Number((lerp(cookTimeRange[0], cookTimeRange[1])).toFixed(1));
    const chopCount = Math.round(lerp(chopRange[0], chopRange[1]));
    const price = Math.round(lerp(priceRange[0], priceRange[1]));
    const patienceSec = Math.round(lerp(patienceRange[0], patienceRange[1]));

    return {
      id: startId + idx,
      name: s.name,
      category: s.category,
      difficulty,
      cookMethod: s.method,
      steps: buildSteps(s.method, difficulty),
      cookTimeSec,
      targetTempC: tempMap[s.method],
      chopCount,
      patienceSec,
      price,
      ingredients: s.ingredients,
      garnish: s.garnish,
      colorHex: s.color,
      accentHex: s.accent,
      note: s.note,
    };
  });
}

export const RECIPES: Recipe[] = [
  ...createTierRecipes(EASY_SEEDS, 'Easy', 1, [4.5, 6.5], [3, 4], [28, 46], [85, 105]),
  ...createTierRecipes(MEDIUM_SEEDS, 'Medium', 51, [6.0, 8.5], [4, 6], [52, 82], [90, 115]),
  ...createTierRecipes(HARD_SEEDS, 'Hard', 101, [7.5, 10.5], [5, 7], [88, 138], [100, 125]),
  ...createTierRecipes(MASTER_SEEDS, 'Master', 151, [9.0, 12.0], [6, 8], [148, 260], [110, 140]),
];

export const TOTAL_RECIPES = RECIPES.length; // Exactly 200

export function pickRandomRecipe(filter: 'All' | Difficulty = 'All', excludeIds: number[] = []): Recipe {
  const pool = RECIPES.filter(
    (r) => (filter === 'All' || r.difficulty === filter) && !excludeIds.includes(r.id)
  );
  const source = pool.length > 0 ? pool : RECIPES;
  return source[Math.floor(Math.random() * source.length)];
}
