import fs from 'fs';

const mockDataPath = 'src/data/mockData.ts';
const sqlPath = 'generate-sql-v2.cjs';

let mockData = fs.readFileSync(mockDataPath, 'utf8');
let sqlData = fs.readFileSync(sqlPath, 'utf8');

const unsplashImages = [
  'https://images.unsplash.com/photo-1585937421612-70a008356fbe',
  'https://images.unsplash.com/photo-1630383249896-424e482df921',
  'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8',
  'https://images.unsplash.com/photo-1513104890138-7c749659a591',
  'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0',
  'https://images.unsplash.com/photo-1569718212165-3a8278d5f624',
  'https://images.unsplash.com/photo-1601050690597-df0568f70950',
  'https://images.unsplash.com/photo-1567337710282-00832b415979',
  'https://images.unsplash.com/photo-1626132647523-66f5bf380027',
  'https://images.unsplash.com/photo-1589301760014-d929f3979dbc',
  'https://images.unsplash.com/photo-1574653853027-5382a3d23a15',
  'https://images.unsplash.com/photo-1546833999-b9f581a1996d',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836',
  'https://images.unsplash.com/photo-1631452180519-c014fe946bc7',
  'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398',
  'https://images.unsplash.com/photo-1512621776951-a57141f2eefd',
  'https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea',
  'https://images.unsplash.com/photo-1461023058943-07fcbe16d735',
  'https://images.unsplash.com/photo-1556679343-c7306c1976bc',
  'https://images.unsplash.com/photo-1512152272829-e3139592d56f',
];

let fallbackIndex = 0;
function getGenericImage() {
    const url = unsplashImages[fallbackIndex % unsplashImages.length];
    fallbackIndex++;
    return url + '?w=400&h=300&fit=crop';
}

function getSpecificImage(name) {
    const n = name.toLowerCase();
    const rand = (max) => Math.floor(Math.random() * max) + 1;
    
    if (n.includes('dosa') || n.includes('uttapam')) return `https://foodish-api.com/images/dosa/dosa${rand(80)}.jpg`;
    if (n.includes('idli')) return `https://foodish-api.com/images/idli/idli${rand(20)}.jpg`;
    if (n.includes('samosa') || n.includes('kachori') || n.includes('roll')) return `https://foodish-api.com/images/samosa/samosa${rand(20)}.jpg`;
    if (n.includes('pizza')) return `https://foodish-api.com/images/pizza/pizza${rand(80)}.jpg`;
    if (n.includes('pasta') || n.includes('noodle')) return `https://foodish-api.com/images/pasta/pasta${rand(30)}.jpg`;
    if (n.includes('burger') || n.includes('pav') || n.includes('vad') || n.includes('bhature')) return `https://foodish-api.com/images/burger/burger${rand(80)}.jpg`;
    if (n.includes('biryani')) return `https://foodish-api.com/images/biryani/biryani${rand(80)}.jpg`;
    if (n.includes('rice') || n.includes('pulao') || n.includes('pongal') || n.includes('upma')) return `https://foodish-api.com/images/rice/rice${rand(30)}.jpg`;
    if (n.includes('butter chicken') || n.includes('chicken') || n.includes('mutton') || n.includes('kebab')) return `https://foodish-api.com/images/butter-chicken/butter-chicken${rand(20)}.jpg`;
    if (n.includes('sweet') || n.includes('jamun') || n.includes('kheer') || n.includes('jalebi') || n.includes('rasgulla') || n.includes('shrikhand')) return `https://foodish-api.com/images/dessert/dessert${rand(30)}.jpg`;
    
    return getGenericImage();
}

function replaceImagesInText(text) {
    // We want to replace the generic mock images but we need to match the actual image objects in the file
    // Format: name: 'Something', price: ..., isVeg: ..., description: '...', image: 'https://...'
    // Replace the image url while keeping the rest intact.
    
    return text.replace(/name:\s*'([^']+)'(?:[^}]+?)image:\s*'([^']+)'/g, (match, name, oldImage) => {
        // Find exactly where image is and replace just the URL part
        const newImage = getSpecificImage(name);
        return match.replace(oldImage, newImage);
    });
}

const newMockData = replaceImagesInText(mockData);
const newSqlData = replaceImagesInText(sqlData);

fs.writeFileSync(mockDataPath, newMockData);
fs.writeFileSync(sqlPath, newSqlData);

console.log('Successfully updated images in mockData.ts and generate-sql-v2.cjs');
