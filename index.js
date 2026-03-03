const {getAllFilePathsWithExtension, readFile} = require('./fileSystem');
const {readLine} = require('./console');

const files = getFiles();

console.log('Please, write your command!');
readLine(processCommand);

function getFiles() {
    const filePaths = getAllFilePathsWithExtension(process.cwd(), 'js');
    return filePaths.map(path => readFile(path));
}

function processCommand(command) {
    const commandAndArgs = command.split(" ");
    command = commandAndArgs[0];

    switch (command) {
        case 'exit':
            process.exit(0);
            break;
        case 'show':
            findAllTODO();
            break;
        case 'important':
            findImportantTODO();
            break;
        case 'user':
            const name = commandAndArgs[1];
            findNameTODO(name.toLowerCase());
            break;
        case 'sort':
            const arg = commandAndArgs[1];
            switch (arg) {
                case 'importance':
                    sortImportantTODO();
                    break;
                case 'user':
                    sortUserTODO();
                    break;
                case 'date':
                    sortDataTODO();
                    break;
            }
            break;
        case 'date':
            findDate(commandAndArgs[1]);
            break;
        default:
            console.log('wrong command');
            break;
    }
}

// TODO you can do it!
function findAllTODO() {
    const lines = findAllTODO1();
    for (const line of lines) {
        console.log(line);
    }
}

function findAllTODO1() {
    const regex = /\/\/\s*todo:?\s*/i;
    let lines1 = [];
    for(file of files)
    {



        const lines = file.split("\r\n");
        let todoLines = lines.filter(line => regex.test(line));
        todoLines = todoLines.map(line => line.slice(line.match(regex).index));
        if(todoLines.length !== 0){
            lines1.push(...todoLines);
        }
    }
    return lines1;
}

function sortImportantTODO() {
    let lines = findAllTODO1();
    lines = lines.sort((a,b) => b.split('!').length - a.split('!').length);
    for(let line of lines){
        console.log(line);
    }
}

function findDate(date){
    let lines = findAllTODO1();
    lines = lines.filter(line => getDateFromLine(line)>new Date(date));
    for(let line of lines){
        console.log(line);
    }
}

function sortUserTODO(){
    let lines = findAllTODO1();
    lines = lines.sort((a,b)=> getUserName(a).localeCompare(getUserName(b)));
    for(let line of lines){
        console.log(line);
    }
}

function sortDataTODO(){
    let lines = findAllTODO1();
    lines = lines.sort((a,b) => getDateFromLine(b).getTime() - getDateFromLine(a).getTime());
    for(let line of lines){
        console.log(line);
    }
}

function findImportantTODO(){
    for(file of files)
    {
        const lines = file.split("\r\n");
        let todoLines = lines.filter(line => line.includes("// "+"TODO "));
        todoLines = todoLines.map(line => "// "+"TODO "+line.split("// "+"TODO ")[1]);
        todoLines = todoLines.filter(line => line.includes("!"));
        if(todoLines.length !== 0){
            console.log(todoLines.join("\n"));
        }
    }
}// todo:   fdfdfdf

function findNameTODO(name){
    for(file of files)
    {
        const lines = file.split("\r\n");
        let todoLines = lines.filter(line => line.includes("// "+"TODO "));
        todoLines = todoLines.map(line => "// "+"TODO "+line.split("// "+"TODO ")[1]);
        todoLines = getUserNames(todoLines, name);
        if(todoLines.length !== 0){
            console.log(todoLines.join("\n"));
        }
    }
}


function getUserNames(todoLines, name) {
    todoLines = todoLines.filter(line => line.split(";").length > 2).filter(line => line.split(";")[0].toLowerCase().includes(name));
    return todoLines;
}

function getUserName(line){
    if(line.split(";").length > 2){
        return line.split(";")[0].toLowerCase().split('// todo ')[1];
    }
    return "zzzzzzzzzzzzzzzzzzz";
}

function getDateFromLine(line){
    if(line.split(";").length > 2) {
        let date = line.split(';')[1];
        return new Date(date);
    }
    return new Date(0);
}

