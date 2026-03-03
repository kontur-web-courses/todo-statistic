const { getAllFilePathsWithExtension, readFile } = require('./fileSystem');
const { readLine } = require('./console');

const files = getFiles();

console.log('Please, write your command!');
readLine(processCommand);

function getFiles() {
    const filePaths = getAllFilePathsWithExtension(process.cwd(), 'js');
    return filePaths.map((path) => readFile(path));
}

function extractTodosFromFiles(fileContents) {
    const todos = [];

    for (const content of fileContents) {
        const lines = String(content).split(/\r?\n/);

        for (const line of lines) {
            const m = line.match(/\/\/\s*TODO\s+(.*)$/);
            if (!m) continue;

            const afterPrefix = m[1];
            todos.push(parseTodo(afterPrefix));
        }
    }

    return todos;
}

function parseTodo(rawAfterPrefix) {
    const importance = (rawAfterPrefix.match(/!/g) || []).length;
    const parts = rawAfterPrefix.split(';');

    if (parts.length >= 3) {
        const author = parts[0].trim();
        const dateStr = parts[1].trim();
        const text = parts.slice(2).join(';').trim();
        const date = parseDate(dateStr);

        return {
            raw: rawAfterPrefix,
            text,
            user: author || null,
            dateStr: dateStr || null,
            date: date,
            importance,
        };
    }

    return {
        raw: rawAfterPrefix,
        text: rawAfterPrefix.trim(),
        user: null,
        dateStr: null,
        date: null,
        importance,
    };
}

function parseDate(s) {
    if (!s) return null;

    const iso = /^(\d{4})-(\d{2})-(\d{2})$/;
    const dmY = /^(\d{2})[./](\d{2})[./](\d{4})$/;

    let d = null;

    if (iso.test(s)) {
        const [, y, m, day] = s.match(iso);
        d = new Date(Number(y), Number(m) - 1, Number(day));
    } else if (dmY.test(s)) {
        const [, day, m, y] = s.match(dmY);
        d = new Date(Number(y), Number(m) - 1, Number(day));
    } else {
        const tmp = new Date(s);
        d = Number.isNaN(tmp.getTime()) ? null : tmp;
    }

    return d && !Number.isNaN(d.getTime()) ? d : null;
}

function formatTodo(todo) {
    const user = todo.user ? `${todo.user}` : '<no user>';
    const date = todo.dateStr ? `${todo.dateStr}` : '<no date>';
    const bang = todo.importance > 0 ? '!'.repeat(todo.importance) : '';
    return `${bang} ${user}; ${date}; ${todo.text}`.trim();
}

function printTodos(list) {
    if (!list.length) {
        console.log('(empty)');
        return;
    }
    list.forEach((t) => console.log(formatTodo(t)));
}

function processCommand(command) {
    const todos = extractTodosFromFiles(files);
    const input = String(command || '').trim();
    const lower = input.toLowerCase();

    switch (true) {
        case input === 'exit':
            process.exit(0);
            break;

        case input === 'show':
            printTodos(todos);
            break;

        case input === 'important':
            printTodos(todos.filter((t) => t.importance > 0));
            break;

        case lower.startsWith('user '): {
            const username = input.slice(5).trim();
            const target = username.toLowerCase();
            const filtered = todos.filter((t) => (t.user || '').toLowerCase() === target);
            printTodos(filtered);
            break;
        }

        case lower.startsWith('sort '): {
            const arg = input.slice(5).trim().toLowerCase();

            switch (arg) {
                case 'importance': {
                    const sorted = [...todos].sort((a, b) => b.importance - a.importance);
                    printTodos(sorted);
                    break;
                }

                case 'user': {
                    const sorted = [...todos].sort((a, b) => {
                        const au = a.user ? a.user.toLowerCase() : null;
                        const bu = b.user ? b.user.toLowerCase() : null;

                        if (au === null && bu === null) return 0;
                        if (au === null) return 1;
                        if (bu === null) return -1;

                        if (au < bu) return -1;
                        if (au > bu) return 1;
                        return 0;
                    });
                    printTodos(sorted);
                    break;
                }

                case 'date': {
                    const sorted = [...todos].sort((a, b) => {
                        const at = a.date ? a.date.getTime() : null;
                        const bt = b.date ? b.date.getTime() : null;

                        if (at === null && bt === null) return 0;
                        if (at === null) return 1;
                        if (bt === null) return -1;

                        return bt - at;
                    });
                    printTodos(sorted);
                    break;
                }

                default:
                    console.log('wrong command');
            }
            break;
        }

        default:
            console.log('wrong command');
    }
}