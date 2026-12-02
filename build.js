import fs from 'fs/promises';
import path from 'path';

const templateDir = "./templates";
const siteDir = "./docs";

const template = await fs.readFile(`${templateDir}/template.html`, "utf8");
const pageTitles = {
    "index.partial.html": "Architectural Drawings in York | York Drawing Services",
    "deramore.partial.html": "Deramore Project | York Drawing Services",
    "floor-plans.partial.html": "Floor Plan Drawings in York | York Drawing Services",
    "garage-conversions-york.partial.html": "Garage Conversion Drawings in York | York Drawing Services",
    "house-extensions-york.partial.html": "House Extension Drawings in York | York Drawing Services",
    "ivy.partial.html": "Ivy Project | York Drawing Services",
    "listed-building-consent.partial.html": "Listed Building Consent Drawings in York | York Drawing Services",
    "loft-conversions-york.partial.html": "Loft Conversion Drawings in York | York Drawing Services",
    "pinewood.partial.html": "Pinewood Project | York Drawing Services",
    "portfolio.partial.html": "Architectural Drawing Portfolio | York Drawing Services",
    "privacy.partial.html": "Privacy Policy | York Drawing Services",
    "reviews.partial.html": "Customer Reviews | York Drawing Services",
    "tawny.partial.html": "Tawny Project | York Drawing Services",
    "shopfront.partial.html": "Shop Drawings in York | York Drawing Services",
    "terms.partial.html": "Terms and Conditions | York Drawing Services",
    "blog/index.partial.html": "Architectural Design Blog | York Drawing Services",
    "blog/listed-building-consent.partial.html": "Listed Building Consent Guide | York Drawing Services",
    "blog/planning-permission-for-extensions-in-york.partial.html": "Planning Permission for Extensions in York | York Drawing Services",
    "blog/retrospective-planning-permission.partial.html": "Retrospective Planning Permission in York: How to Put Things Right | York Drawing Services",
};

async function processDirectory(dir, relativeDir = "") {
    const files = await fs.readdir(dir);

    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = await fs.stat(filePath);

        if (stat.isDirectory()) {
            // Recursively process subdirectories
            await processDirectory(filePath, path.join(relativeDir, file));
        } else if (file.endsWith("partial.html")) {
            const content = await fs.readFile(filePath, "utf8");
            const sourcePath = path.relative(templateDir, filePath).split(path.sep).join("/");
            const title = pageTitles[sourcePath];
            if (!title) {
                throw new Error(`Missing page title for ${sourcePath}`);
            }
            const html = template
                .replace("%%TITLE%%", title)
                .replace("%%CONTENT%%", content);

            if (file === "index.partial.html") {
                console.log(`Building main page...`);
                const outputPath = relativeDir 
                    ? `${siteDir}/pages/${relativeDir}/index.html`
                    : `${siteDir}/index.html`;
                await fs.writeFile(outputPath, html);
            } else {
                console.log(`Building page: ${relativeDir}/${file}...`);
                const pageName = file.replace(".partial.html", "");
                const outputPath = relativeDir 
                    ? `${siteDir}/pages/${relativeDir}/${pageName}/index.html`
                    : `${siteDir}/pages/${pageName}/index.html`;
                
                await fs.mkdir(outputPath.substring(0, outputPath.lastIndexOf("/")), { recursive: true });
                await fs.writeFile(outputPath, html);
            }
        }
    }
}

await processDirectory(templateDir);