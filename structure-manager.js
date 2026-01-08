#!/usr/bin/env node

/**
 * GLOGL Structure Manager
 * Automatically organizes project files, fixes misspellings, and creates proper folder structure
 * 
 * Usage: node structure-manager.js [options]
 */

const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Configuration for GLOGL project
const PROJECT_CONFIG = {
    name: "GLOGL",
    version: "1.0.0",
    
    // Correct spellings and target folders
    correctSpellings: {
        // Common misspellings
        "app.js": "app.js",
        "App.js": "app.js",
        "main.js": "app.js",
        "script.js": "app.js",
        "index.htm": "index.html",
        "index.html": "index.html",
        "Index.html": "index.html",
        "style.css": "style.css",
        "Style.css": "style.css",
        "styles.css": "style.css",
        "README.md": "README.md",
        "Readme.md": "README.md",
        "readme.md": "README.md",
        "LICENSE": "LICENSE",
        "license": "LICENSE",
        "gitignore": ".gitignore",
        ".gitignore": ".gitignore",
        "config.js": "config.js",
        "config.example.js": "config.example.js"
    },
    
    // File type to folder mapping
    fileTypes: {
        html: ["index.html", "*.html"],
        css: ["style.css", "*.css"],
        js: ["app.js", "*.js"],
        utils: ["utils/*.js"],
        assets: ["assets/**/*"],
        images: ["assets/images/*"],
        icons: ["assets/icons/*"]
    },
    
    // Target folder structure
    targetStructure: {
        "": ["index.html", "README.md", "LICENSE", ".gitignore", "config.js", "config.example.js"],
        "css/": ["style.css", "*.css"],
        "js/": ["app.js"],
        "utils/": ["utils/*.js"],
        "assets/images/": ["*.jpg", "*.jpeg", "*.png", "*.gif", "*.svg"],
        "assets/icons/": ["*.ico", "*.svg"],
        "assets/fonts/": ["*.ttf", "*.woff", "*.woff2"],
        "docs/": ["*.md", "*.txt"]
    }
};

// Color codes for console output
const COLORS = {
    reset: "\x1b[0m",
    red: "\x1b[31m",
    green: "\x1b[32m",
    yellow: "\x1b[33m",
    blue: "\x1b[34m",
    magenta: "\x1b[35m",
    cyan: "\x1b[36m"
};

// Create readline interface
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

class StructureManager {
    constructor() {
        this.currentDir = process.cwd();
        this.stats = {
            renamed: 0,
            moved: 0,
            foldersCreated: 0,
            errors: 0
        };
    }

    // Main function
    async run() {
        this.printHeader();
        
        const action = await this.askAction();
        
        switch(action) {
            case '1':
                await this.organizeAll();
                break;
            case '2':
                await this.fixMisspellings();
                break;
            case '3':
                await this.createStructure();
                break;
            case '4':
                await this.analyzeStructure();
                break;
            case '5':
                this.showHelp();
                break;
            default:
                console.log(`${COLORS.yellow}Exiting...${COLORS.reset}`);
                process.exit(0);
        }
        
        rl.close();
    }

    printHeader() {
        console.log(`
${COLORS.cyan}╔══════════════════════════════════════╗
║    GLOGL Structure Manager v${PROJECT_CONFIG.version}   ║
╚══════════════════════════════════════╝${COLORS.reset}
Project: ${PROJECT_CONFIG.name}
Location: ${this.currentDir}
`);
    }

    async askAction() {
        return new Promise((resolve) => {
            console.log(`${COLORS.yellow}What would you like to do?${COLORS.reset}`);
            console.log(`${COLORS.green}1${COLORS.reset} - Organize All (Fix + Move + Structure)`);
            console.log(`${COLORS.green}2${COLORS.reset} - Fix Misspellings Only`);
            console.log(`${COLORS.green}3${COLORS.reset} - Create Folder Structure Only`);
            console.log(`${COLORS.green}4${COLORS.reset} - Analyze Current Structure`);
            console.log(`${COLORS.green}5${COLORS.reset} - Show Help / Expected Structure`);
            console.log(`${COLORS.green}0${COLORS.reset} - Exit`);
            
            rl.question('\nEnter choice (1-5): ', (answer) => {
                resolve(answer.trim());
            });
        });
    }

    // Fix misspelled filenames
    async fixMisspellings() {
        console.log(`\n${COLORS.blue}🔧 Fixing Misspelled Filenames...${COLORS.reset}`);
        
        const files = fs.readdirSync(this.currentDir).filter(file => 
            !fs.statSync(path.join(this.currentDir, file)).isDirectory()
        );
        
        for (const file of files) {
            const corrected = PROJECT_CONFIG.correctSpellings[file];
            if (corrected && corrected !== file) {
                try {
                    fs.renameSync(
                        path.join(this.currentDir, file),
                        path.join(this.currentDir, corrected)
                    );
                    console.log(`${COLORS.green}✓ Renamed:${COLORS.reset} ${file} -> ${corrected}`);
                    this.stats.renamed++;
                } catch (error) {
                    console.log(`${COLORS.red}✗ Error renaming ${file}:${COLORS.reset} ${error.message}`);
                    this.stats.errors++;
                }
            }
        }
        
        console.log(`${COLORS.green}✅ Fixed ${this.stats.renamed} filenames${COLORS.reset}`);
    }

    // Create folder structure
    async createStructure() {
        console.log(`\n${COLORS.blue}📁 Creating Folder Structure...${COLORS.reset}`);
        
        // Create all target folders
        const folders = Object.keys(PROJECT_CONFIG.targetStructure);
        for (const folder of folders) {
            if (folder && !fs.existsSync(path.join(this.currentDir, folder))) {
                try {
                    fs.mkdirSync(path.join(this.currentDir, folder), { recursive: true });
                    console.log(`${COLORS.green}✓ Created folder:${COLORS.reset} ${folder}`);
                    this.stats.foldersCreated++;
                } catch (error) {
                    console.log(`${COLORS.red}✗ Error creating ${folder}:${COLORS.reset} ${error.message}`);
                    this.stats.errors++;
                }
            }
        }
        
        console.log(`${COLORS.green}✅ Created ${this.stats.foldersCreated} folders${COLORS.reset}`);
    }

    // Organize files into correct folders
    async organizeAll() {
        await this.fixMisspellings();
        await this.createStructure();
        
        console.log(`\n${COLORS.blue}📦 Organizing Files into Folders...${COLORS.reset}`);
        
        // Get all files in root
        const files = fs.readdirSync(this.currentDir).filter(file => {
            const filePath = path.join(this.currentDir, file);
            return fs.statSync(filePath).isFile();
        });
        
        // Move files to appropriate folders
        for (const file of files) {
            const targetFolder = this.getTargetFolder(file);
            
            if (targetFolder) {
                try {
                    const oldPath = path.join(this.currentDir, file);
                    const newPath = path.join(this.currentDir, targetFolder, file);
                    
                    // Don't move if already in correct location
                    if (oldPath !== newPath && !fs.existsSync(newPath)) {
                        fs.renameSync(oldPath, newPath);
                        console.log(`${COLORS.green}✓ Moved:${COLORS.reset} ${file} -> ${targetFolder}`);
                        this.stats.moved++;
                    }
                } catch (error) {
                    console.log(`${COLORS.red}✗ Error moving ${file}:${COLORS.reset} ${error.message}`);
                    this.stats.errors++;
                }
            }
        }
        
        this.printSummary();
    }

    // Determine target folder for a file
    getTargetFolder(filename) {
        const ext = path.extname(filename).toLowerCase();
        
        // Check target structure mapping
        for (const [folder, patterns] of Object.entries(PROJECT_CONFIG.targetStructure)) {
            for (const pattern of patterns) {
                if (this.matchesPattern(filename, pattern)) {
                    return folder;
                }
            }
        }
        
        // Default based on extension
        switch(ext) {
            case '.html':
                return '';
            case '.css':
                return 'css/';
            case '.js':
                return filename === 'app.js' ? '' : 'js/';
            case '.json':
            case '.md':
            case '.txt':
                return '';
            case '.jpg':
            case '.jpeg':
            case '.png':
            case '.gif':
            case '.svg':
                return 'assets/images/';
            case '.ico':
                return 'assets/icons/';
            case '.ttf':
            case '.woff':
            case '.woff2':
                return 'assets/fonts/';
            default:
                return 'docs/';
        }
    }

    // Simple pattern matching
    matchesPattern(filename, pattern) {
        if (pattern === filename) return true;
        if (pattern === '*.' + path.extname(filename).slice(1)) return true;
        if (pattern.includes('*') && filename.includes(pattern.replace('*', ''))) return true;
        return false;
    }

    // Analyze current structure
    async analyzeStructure() {
        console.log(`\n${COLORS.blue}🔍 Analyzing Current Structure...${COLORS.reset}`);
        
        const files = this.getAllFiles(this.currentDir);
        const issues = [];
        
        // Check for common issues
        files.forEach(file => {
            // Check for common misspellings
            if (PROJECT_CONFIG.correctSpellings[path.basename(file)] && 
                PROJECT_CONFIG.correctSpellings[path.basename(file)] !== path.basename(file)) {
                issues.push({
                    type: 'misspelling',
                    file: file,
                    suggestion: PROJECT_CONFIG.correctSpellings[path.basename(file)]
                });
            }
            
            // Check for files in wrong folders
            const expectedFolder = this.getTargetFolder(path.basename(file));
            const actualFolder = path.dirname(file).replace(this.currentDir, '') || '/';
            
            if (expectedFolder && actualFolder !== expectedFolder && expectedFolder !== '') {
                issues.push({
                    type: 'wrong_location',
                    file: file,
                    current: actualFolder,
                    suggested: expectedFolder
                });
            }
        });
        
        // Check for missing folders
        const requiredFolders = Object.keys(PROJECT_CONFIG.targetStructure).filter(f => f !== '');
        requiredFolders.forEach(folder => {
            if (!fs.existsSync(path.join(this.currentDir, folder))) {
                issues.push({
                    type: 'missing_folder',
                    folder: folder
                });
            }
        });
        
        // Print analysis
        if (issues.length === 0) {
            console.log(`${COLORS.green}✅ Structure looks good! No issues found.${COLORS.reset}`);
        } else {
            console.log(`${COLORS.yellow}⚠️ Found ${issues.length} issues:${COLORS.reset}\n`);
            
            issues.forEach((issue, index) => {
                console.log(`${index + 1}. ${this.formatIssue(issue)}`);
            });
            
            const fix = await this.askYesNo('\nWould you like to fix these issues now? (y/n): ');
            if (fix === 'y') {
                await this.organizeAll();
            }
        }
    }

    getAllFiles(dir, fileList = []) {
        const files = fs.readdirSync(dir);
        
        files.forEach(file => {
            const filePath = path.join(dir, file);
            if (fs.statSync(filePath).isDirectory()) {
                this.getAllFiles(filePath, fileList);
            } else {
                fileList.push(filePath);
            }
        });
        
        return fileList;
    }

    formatIssue(issue) {
        switch(issue.type) {
            case 'misspelling':
                return `Misspelled filename: "${path.basename(issue.file)}" → "${issue.suggestion}"`;
            case 'wrong_location':
                return `File in wrong location: "${path.basename(issue.file)}" (in ${issue.current}) should be in "${issue.suggested}"`;
            case 'missing_folder':
                return `Missing folder: "${issue.folder}"`;
            default:
                return `Unknown issue: ${issue.type}`;
        }
    }

    async askYesNo(question) {
        return new Promise((resolve) => {
            rl.question(question, (answer) => {
                resolve(answer.trim().toLowerCase() === 'y' ? 'y' : 'n');
            });
        });
    }

    showHelp() {
        console.log(`\n${COLORS.cyan}📚 GLOGL Expected Structure:${COLORS.reset}`);
        console.log(`
${this.currentDir}/
├── index.html              # Main HTML file
├── style.css               # Main stylesheet
├── app.js                  # Main JavaScript
├── config.js              # Configuration (optional)
├── config.example.js      # Config template
├── README.md              # Documentation
├── LICENSE                # MIT License
├── .gitignore            # Git ignore rules
├── css/                   # Additional stylesheets
│   └── (additional .css files)
├── js/                    # Additional scripts
│   └── (additional .js files)
├── utils/                 # Utility functions
│   ├── api.js            # API calls
│   ├── facts.js          # Fact generator
│   └── map.js            # Map utilities
└── assets/               # All media files
    ├── images/           # Pictures, screenshots
    ├── icons/            # Favicon, button icons
    └── fonts/            # Custom fonts (optional)
        `);
        
        console.log(`\n${COLORS.yellow}🚀 Usage:${COLORS.reset}`);
        console.log(`node structure-manager.js        # Interactive mode`);
        console.log(`node structure-manager.js fix    # Fix misspellings only`);
        console.log(`node structure-manager.js org    # Organize everything`);
    }

    printSummary() {
        console.log(`\n${COLORS.cyan}📊 Summary:${COLORS.reset}`);
        console.log(`${COLORS.green}✓ Renamed:${COLORS.reset} ${this.stats.renamed} files`);
        console.log(`${COLORS.green}✓ Moved:${COLORS.reset} ${this.stats.moved} files to correct folders`);
        console.log(`${COLORS.green}✓ Created:${COLORS.reset} ${this.stats.foldersCreated} folders`);
        if (this.stats.errors > 0) {
            console.log(`${COLORS.red}⚠ Errors:${COLORS.reset} ${this.stats.errors}`);
        }
        console.log(`\n${COLORS.green}✅ Structure management complete!${COLORS.reset}`);
    }
}

// Handle command line arguments
const args = process.argv.slice(2);
const manager = new StructureManager();

if (args.length === 0) {
    manager.run();
} else {
    switch(args[0]) {
        case 'fix':
            manager.fixMisspellings().then(() => {
                console.log(`${COLORS.green}✅ Done!${COLORS.reset}`);
                process.exit(0);
            });
            break;
        case 'org':
        case 'organize':
            manager.organizeAll().then(() => {
                console.log(`${COLORS.green}✅ Done!${COLORS.reset}`);
                process.exit(0);
            });
            break;
        case 'help':
            manager.showHelp();
            process.exit(0);
            break;
        default:
            console.log(`${COLORS.red}Unknown command: ${args[0]}${COLORS.reset}`);
            console.log(`Usage: node structure-manager.js [fix|org|help]`);
            process.exit(1);
    }
}
