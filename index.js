const {getAllFilePathsWithExtension, readFile} = require('./fileSystem');
const {readLine} = require('./console');

const files = getFiles();

console.log('Please, write your command!');
readLine(processCommand);

function getFiles() {
    const filePaths = getAllFilePathsWithExtension(process.cwd(), 'js');
    return filePaths.map(path => readFile(path));
}

function getTodos() {
    const todos = [];

    for (const content of files) {
        const lines = content.split('\n');

        for (const line of lines) {
            const commentStart = line.indexOf('//');

            if (commentStart !== -1) {
                const comment = line.substring(commentStart + 2);
                if (comment.toLowerCase().includes('todo')) {
                    todos.push(comment.trim());
                }
            }
        }
    }

    return todos;
}

function processCommand(command) {
    let commandArray = command.split(" ")
    switch (commandArray[0]) {
        case 'exit':
            process.exit(0);
            break;
        case 'show':
            const todos = getTodos();
            console.log(todos);
            break
        case 'important':
            const todoImportant = getTodos();
            const filtered = todoImportant.filter(str => str.includes('!'));
            console.log(sortByCharDesc(filtered, '!'));
            break
        case 'user':
            if (commandArray.length < 2) break;
            const todosUser = getTodosFromUser(getTodos(), commandArray[1]);
            console.log(todosUser);
        default:
            console.log('wrong command');
            break;
    }
}

function sortByCharDesc(strings, char) {
    const countOccurrences = (str) => str.split(char).length - 1;
    return strings.slice().sort((a, b) => countOccurrences(b) - countOccurrences(a));
}

// TODO you can do it!

function getTodosFromUser(todos, username) {
    if (!username) return [];
    
    const result = [];
    const searchUsername = username.toLowerCase().trim();
    
    for (let i = 0; i < todos.length; i++) {
        const todo = todos[i];
        
        const authorRegex = /\/\/\s*TODO\s*\{\s*([^;]+)\s*;/i;
        const authorMatch = todo.match(authorRegex);
        
        if (authorMatch) {
            const todoAuthor = authorMatch[1].trim().toLowerCase();
            
            if (todoAuthor === searchUsername) {
                result.push(todo);
            }
        }
    }
    
    return result;
}