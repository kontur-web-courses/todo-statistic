const {getAllFilePathsWithExtension, readFile} = require('./fileSystem');
const {readLine} = require('./console');

const files = getFiles();

console.log('Please, write your command!');
readLine(processCommand);

function getFiles() {
    const filePaths = getAllFilePathsWithExtension(process.cwd(), 'js');
    return filePaths.map(path => readFile(path));
}

function getToDos() {
    let list = []
    for (const file of getFiles()) {
        for (const str of file.split('\n')) {
            if (str.includes("// TODO")) {
                list.push(str.substring(str.indexOf("// TODO"), str.length));
            }
        }
    }
    return list;
}

function getUserInfo(str) {
    const parsedText = str.split('; ')
    if (parsedText.length === 1) {
        return {
            name: '',
            date: '',
            text: str,
            isUser: false
        }
    }
    const [rawUsername, date, text] = parsedText;
    return {
        name: rawUsername.split(' ')[2],
        date: date,
        text: text,
        isUser: true
    }

}
function processCommand(command) {
    const result = getToDos();
    const suffix = command.split(' ')
    command = suffix[0]
    const command_args = suffix.slice(1, suffix.length)
    switch (command) {
        case 'exit':
            process.exit(0);
            break;
        case 'show':
            console.log(renderTodosTable(result));
            break;
        case 'important':
            console.log(renderTodosTable(result.filter(str => str.includes('!'))));
            break;
        case 'user':
            console.log(renderTodosTable(result.filter(str => str.toLowerCase().includes(command_args[0].toLowerCase()))));
            break;
        case 'sort':
            const arg = command_args[0];
            if (arg === 'importance'){
                const linesImp = result.filter(str => str.includes('!'));
                console.log(renderTodosTable(linesImp.sort((a, b) => b.split('!').length - a.split('!').length)));
                const lineNoImp = result.filter(str => !str.includes('!'));
                console.log(renderTodosTable(lineNoImp));
            }
            else if (arg === 'user') {
                const userStrings= result.filter(str => getUserInfo(str).isUser);
                const notUserStrings = result.filter(str => !getUserInfo(str).isUser);
                console.log(renderTodosTable(userStrings));
                console.log(renderTodosTable(notUserStrings));
            }
            else if (arg === 'date') {
                const dateStrings = result.filter(str => getUserInfo(str).isUser);
                const notDateStrings = result.filter(str => !getUserInfo(str).isUser);
                console.log(renderTodosTable(dateStrings.sort(
                    (a, b) =>
                        new Date(getUserInfo(b).date) - new Date(getUserInfo(a).date)))
                );
                console.log(renderTodosTable(notDateStrings));
            }
            break;
        case 'date':
            const time = command_args[0];
            const dateStrings = result.filter(str => getUserInfo(str).isUser);
            console.log(renderTodosTable(dateStrings.filter(str => getUserInfo(str).date > time)));
            break;
        default:
            console.log('wrong command');
            break;
    }
}

function renderTodosTable(todoLines) {
    const W_IMPORTANCE = 1;
    const W_USER = 10;
    const W_DATE = 10;
    const W_COMMENT = 50;

    const cut = (value, width) => {
        const s = value ?? '';
        if (s.length <= width) return s;
        if (width <= 3) return s.slice(0, width);
        return s.slice(0, width - 3) + '...';
    };

    const cell = (value, width) => cut(value, width).padEnd(width);

    const getComment = (line, info) => {
        if (info.isUser) return info.text;
        const idx = line.indexOf('// TODO');
        if (idx === -1) return line.trim();
        return line.slice(idx + '// TODO'.length).trim();
    };

    return todoLines
        .map(line => {
            const info = getUserInfo(line);
            const importance = line.includes('!') ? '!' : '';
            const user = info.isUser ? info.name : '';
            const date = info.isUser ? info.date : '';
            const comment = getComment(line, info);

            return (
                `  ${cell(importance, W_IMPORTANCE)}  |` +
                `  ${cell(user, W_USER)}  |` +
                `  ${cell(date, W_DATE)}  |` +
                `  ${cell(comment, W_COMMENT)}`
            );
        })
        .join('\n');
}
// TODO you can do it!
