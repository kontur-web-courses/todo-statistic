const {getAllFilePathsWithExtension, readFile} = require('./fileSystem');
const {readLine} = require('./console');
const path = require('path');

const files = getFilesWithNames();

console.log('Please, write your command!');
readLine(processCommand);

function getFilesWithNames() {
    const filePaths = getAllFilePathsWithExtension(process.cwd(), 'js');
    return filePaths.map(filePath => {
        return {
            name: path.basename(filePath),
            content: readFile(filePath)
        };
    });
}

function getAllTodos() {
    const todos = [];
    const todoRegex = /\/\/.*TODO(.*)/gi;

    for (const file of files) {
        const lines = file.content.split('\n');
        for (const line of lines) {
            todoRegex.lastIndex = 0;
            const match = todoRegex.exec(line);
            if (match) {
                todos.push(parseTodo(match[1].trim(), file.name));
            }
        }
    }
    return todos;
}

function parseTodo(text, fileName) {
    const cleanText = text.replace(/^[: ]+/, '');

    const parts = cleanText.split(';').map(p => p.trim());
    let user = '', date = '', comment = cleanText;

    if (parts.length === 3) {
        user = parts[0];
        date = parts[1];
        comment = parts[2];
    }

    return {
        importance: (cleanText.match(/!/g) || []).length,
        user: user.toLowerCase(),
        userNameOriginal: user || '',
        date: date ? new Date(date) : null,
        dateStr: date || '',
        comment: comment || '',
        fileName: fileName,
        fullText: cleanText
    };
}


function processCommand(command) {
    const args = command.split(' ');
    const cmd = args[0];
    const param = args[1];

    let todos = getAllTodos();

    switch (cmd) {
        case 'exit':
            process.exit(0);
            break;
        case 'show':
            renderTable(todos);
            break;
        case 'important':
            renderTable(todos.filter(t => t.importance > 0));
            break;
        case 'user':
            renderTable(todos.filter(t => t.user === param.toLowerCase()));
            break;
        case 'sort':
            if (param === 'importance') {
                todos.sort((a, b) => b.importance - a.importance);
            } else if (param === 'user') {
                todos.sort((a, b) => (a.user || 'zzz').localeCompare(b.user || 'zzz'));
            } else if (param === 'date') {
                todos.sort((a, b) => (b.date || 0) - (a.date || 0));
            }
            renderTable(todos);
            break;
        case 'date':
            const filterDate = new Date(param);
            renderTable(todos.filter(t => t.date && t.date >= filterDate));
            break;
        default:
            console.log('wrong command');
            break;
    }
}

function renderTable(todos) {
    const columns = [
        { title: '!', key: 'importance', max: 1 },
        { title: 'user', key: 'userNameOriginal', max: 10 },
        { title: 'date', key: 'dateStr', max: 10 },
        { title: 'comment', key: 'comment', max: 50 },
        { title: 'file', key: 'fileName', max: 15 }
    ];

    const widths = columns.map(col => {
        const contentMax = Math.max(...todos.map(t => String(t[col.key] || '').length), col.title.length);
        return Math.min(contentMax, col.max);
    });

    const formatCell = (text, width) => {
        text = String(text);
        if (text.length > width) return text.substring(0, width - 3) + '...';
        return text.padEnd(width);
    };

    const printRow = (cells) => {
        console.log(cells.map((c, i) => `  ${formatCell(c, widths[i])}  `).join('|'));
    };

    printRow(columns.map(c => c.title));
    const totalWidth = widths.reduce((a, b) => a + b, 0) + (widths.length * 5) - 1;
    console.log('-'.repeat(totalWidth));

    todos.forEach(t => {
        printRow([
            t.importance > 0 ? '!' : '',
            t.userNameOriginal,
            t.dateStr,
            t.comment,
            t.fileName
        ]);
    });

    if (todos.length > 0) console.log('-'.repeat(totalWidth));
}