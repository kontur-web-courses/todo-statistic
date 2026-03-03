const {getAllFilePathsWithExtension, readFile} = require('./fileSystem');
const {readLine} = require('./console');

const files = getFiles();
const todos = [];
for (const file of files) {
    for (const line of file.split('\n')) {
        if (line.includes("// TODO")) {
            todos.push(line.trim());
        }
    }
}

console.log('Please, write your command!');
readLine(processCommand);

function getFiles() {
    const filePaths = getAllFilePathsWithExtension(process.cwd(), 'js');
    return filePaths.map(path => readFile(path));
}

function processCommand(command) {
    switch (command) {
        case 'exit':
            process.exit(0);
            break;
        case "show":
            console.log(todos);
            break;
        case "important":
            console.log(todos.filter(todo => todo.includes("!")))
            break;
        default:
            console.log('wrong command');
            break;
    }
}

// TODO you can do it!
