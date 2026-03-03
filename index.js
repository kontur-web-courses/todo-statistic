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
                if (comment.toLowerCase().includes('todo ')) {
                    todos.push(comment.trim());
                }
            }
        }
    }

    return todos;
}

function extractUser(comment) {
    const todoIndex = comment.toUpperCase().indexOf('TODO');
    if (todoIndex === -1) 
        return null;

    let start = todoIndex + 4;

    while (start < comment.length && comment[start] === ' ') 
        start++;

    const semicolonIndex = comment.indexOf(';', start);
    if (semicolonIndex === -1) 
        return null;

    return comment.substring(start, semicolonIndex).trim();
}

function extractDate(comment) {
    const todoIndex = comment.toUpperCase().indexOf('TODO');
    if (todoIndex === -1) 
        return null;

    let start = todoIndex + 4;
    while (start < comment.length && comment[start] === ' ') 
        start++;

    const firstSemicolon = comment.indexOf(';', start);
    if (firstSemicolon === -1) 
        return null;

    const afterFirst = firstSemicolon + 1;
    const secondSemicolon = comment.indexOf(';', afterFirst);

    if (secondSemicolon === -1) 
        return null;
    const possibleDate = comment.substring(afterFirst, secondSemicolon).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(possibleDate)) {
        return possibleDate;
    }
    return null;
}

function countImportance(comment) {
    let count = 0;
    for (let i = 0; i < comment.length; i++) {
        if (comment[i] === '!') count++;
    }
    return count;
}

function sortImportance(todos) {
    return todos.slice().sort((a, b) => countImportance(b) - countImportance(a));
}

function sortUser(todos) {
    return todos.slice().sort((a, b) => {
        const userA = extractUser(a);
        const userB = extractUser(b);
        if (userA === null && userB === null) return 0;
        if (userA === null) return 1;
        if (userB === null) return -1;
        return userA.localeCompare(userB);
    });
}

function sortDate(todos) {
    return todos.slice().sort((a, b) => {
        const dateA = extractDate(a);
        const dateB = extractDate(b);
        if (dateA === null && dateB === null) return 0;
        if (dateA === null) return 1;
        if (dateB === null) return -1;
        if (dateA > dateB) return -1;
        if (dateA < dateB) return 1;
        return 0;
    });
}

function getTodosFromUser(todos, username) {
    const result = [];
    const searchUsername = username.toLowerCase();
    for (const todo of todos) {
        const user = extractUser(todo);
        if (user && user.toLowerCase() === searchUsername) {
            result.push(todo);
        }
    }
    return result;
}
// TODO !!!!!
function processCommand(command) {
    let commandArray = command.split(' ');
    let cmd = commandArray[0].toLowerCase();

    switch (cmd) {
        case 'exit':
            process.exit(0);
            break;
        case 'show':
            const todos = getTodos();
            console.log(todos);
            break;
        case 'important': {
            const todoImportant = getTodos();
            const filtered = todoImportant.filter(str => str.includes('!'));
            console.log(sortImportance(filtered));
            break;
        }
        case 'user': {
            const username = commandArray.slice(1).join(' ');
            const todosUser = getTodosFromUser(getTodos(), username);
            console.log(todosUser);
            break;
        }
        case 'sort': {
            const sortType = commandArray[1].toLowerCase();
            const todos = getTodos();
            let sorted;
            switch (sortType) {
                case 'importance':
                    sorted = sortImportance(todos);
                    break;
                case 'user':
                    sorted = sortUser(todos);
                    break;
                case 'date':
                    sorted = sortDate(todos);
                    break;
                default:
                    console.log('Не знаю такое');
                    return;
            }
            console.log(sorted);
            break;
        }
        default:
            console.log('сосиска');
            break;
    }
}