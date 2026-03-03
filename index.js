const {getAllFilePathsWithExtension, readFile} = require('./fileSystem');
const {readLine} = require('./console');
// tOdO
//toDO:user
const files = getFiles();
const todos = [];
for (const file of files) {
    for (const line of file.split('\n')) {
        // let index = line.indexOf("// TODO");
        let match = line.match(/(\/\/.?todo)/i);
        let index = -1;
        if (match !== null) {
            index = match.index;
        }
        if (index !== -1) {
            if (line[index - 1] !== "\'" && line[index - 1] !== "\"" && line[index - 1] !== "\`") {
                todos.push("//" + line.trim().split("//")[1]);
            }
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
    let [comm, arg] = command.split(' ');
    switch (comm) {
        case 'exit':
            process.exit(0);
            break;
        case "show":
            console.log(todos);
            break;
        case "important":
            console.log(todos.filter(todo => todo.includes("!")))
            break;
        case "user":
            console.log(todos.filter(todo => todo.includes(`// TODO ${arg}`)));
            break;
        case "sort":
            switch (arg) {
                case "importance":
                    const sortedImportantTodos = todos.sort((a, b) => {
                        const countA = (a.match(/!/g) || []).length;
                        const countB = (b.match(/!/g) || []).length;
                        return countB - countA;
                    });
                    console.log(sortedImportantTodos);
                    break;
                case "user":
                    const sorted = todos.sort((a, b) => {
                        let todoPartA = a.match(/(\/\/.?todo)/i)[1];
                        let todoPartB = b.match(/(\/\/.?todo)/i)[1];
                        let authorA = a.split(';')[0].replace(todoPartA, '').trim();
                        let authorB = b.split(';')[0].replace(todoPartB, '').trim();
                        if (authorA[0] === ":") authorA = authorA.slice(1);
                        if (authorB[0] === ":") authorB = authorB.slice(1);

                        if (!authorA)
                            return 1;

                        if (!authorB)
                            return -1;

                        return authorA.localeCompare(authorB);
                    });
                    console.log(sorted);
                    break;
                case "date":
                    const dateSorted = todos.sort((a, b) => {
                        let dateA = a.split(';')[1] || '0000-00-00';
                        let dateB = b.split(';')[1] || '0000-00-00';
                        return new Date(dateB) - new Date(dateA);
                    })
                    console.log(dateSorted);
                    break;
            }
        case "date":
            let afterDate = new Date(arg);
            let filtered = todos.filter(todo => {
                let date = todo.split(';')[1] || '0000-00-00';
                return new Date(date) > afterDate;
            })
            console.log(filtered);
            break;
        default:
            console.log('wrong command');
            break;
    }
}

// TODO you can do it!
