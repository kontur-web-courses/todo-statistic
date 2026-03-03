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
        case 'sort':
            if (commandArray.length < 2) {
                console.log('Укажите параметр: importance, user или date');
                break;
            }
            const sortParam = commandArray[1].toLowerCase();
            const todosForSort = getTodos();
            const sortedTodos = sortTodos(todosForSort, sortParam);
            console.log(sortedTodos);
            break;
        default:
            console.log('wrong command');
            break;
    }
}

// TODO you can do it!
function getTodosFromUser(todos, username) {
    if (!username) return [];
    
    const result = [];
    const searchUsername = username.toLowerCase().trim();
    
    for (let i = 0; i < todos.length; i++) {
        const todo = todos[i];
        
        const todoIndex = todo.toUpperCase().indexOf('TODO {');
        
        if (todoIndex !== -1) {
            const startBrace = todo.indexOf('{', todoIndex);
            if (startBrace !== -1) {
                const endSemicolon = todo.indexOf(';', startBrace);
                
                if (endSemicolon !== -1) {
                    let todoAuthor = todo.substring(startBrace + 1, endSemicolon).trim().toLowerCase();
                    
                    if (todoAuthor === searchUsername) {
                        result.push(todo);
                    }
                }
            }
        }
    }
    
    return result;
}

function sortTodos(todos, param) {
    const todosCopy = [...todos];
    
    switch(param) {
        case 'importance':
            return todosCopy.sort((a, b) => {
                const countA = countChar(a, '!');
                const countB = countChar(b, '!');
                return countB - countA;
            });
            
        case 'user':
            return todosCopy.sort((a, b) => {
                const userA = extractUser(a);
                const userB = extractUser(b);
                
                if (userA === '' && userB === '') return 0;
                if (userA === '') return 1;
                if (userB === '') return -1;
                
                if (userA < userB) return -1;
                if (userA > userB) return 1;
                return 0;
            });
            
        case 'date':
            return todosCopy.sort((a, b) => {
                const dateA = extractDate(a);
                const dateB = extractDate(b);
                
                if (dateA === '' && dateB === '') return 0;
                if (dateA === '') return 1;
                if (dateB === '') return -1;
                
                const normalizedA = normalizeDate(dateA);
                const normalizedB = normalizeDate(dateB);
                
                if (normalizedA > normalizedB) return -1;
                if (normalizedA < normalizedB) return 1;
                return 0;
            });
            
        default:
            return todosCopy;
    }
}

function countChar(str, char) {
    let count = 0;
    for (let i = 0; i < str.length; i++) {
        if (str[i] === char) count++;
    }
    return count;
}

function extractUser(todo) {
    const todoUpper = todo.toUpperCase();
    const todoIndex = todoUpper.indexOf('TODO {');
    
    if (todoIndex === -1) return '';
    
    const startBrace = todo.indexOf('{', todoIndex);
    if (startBrace === -1) return '';
    
    const endSemicolon = todo.indexOf(';', startBrace);
    if (endSemicolon === -1) return '';
    
    return todo.substring(startBrace + 1, endSemicolon).trim();
}

function extractDate(todo) {
    const todoUpper = todo.toUpperCase();
    const todoIndex = todoUpper.indexOf('TODO {');
    
    if (todoIndex === -1) return '';
    
    const startBrace = todo.indexOf('{', todoIndex);
    if (startBrace === -1) return '';
    
    const firstSemicolon = todo.indexOf(';', startBrace);
    if (firstSemicolon === -1) return '';
    
    const secondSemicolon = todo.indexOf(';', firstSemicolon + 1);
    if (secondSemicolon === -1) return '';
    
    return todo.substring(firstSemicolon + 1, secondSemicolon).trim();
}

function normalizeDate(dateStr) {
    if (dateStr.includes('.')) {
        const parts = dateStr.split('.');
        if (parts.length === 3) {
            return parts[2] + parts[1] + parts[0];
        }
    }
    else if (dateStr.includes('-')) {
        const parts = dateStr.split('-');
        if (parts.length === 3) {
            return parts[0] + parts[1] + parts[2];
        }
    }
    else if (dateStr.includes('/')) {
        const parts = dateStr.split('/');
        if (parts.length === 3) {
            return parts[2] + parts[1] + parts[0];
        }
    }
    
    return dateStr;
}

// TODO you can do it!