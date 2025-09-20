let todos = [];

function addTodo() {
    // Get input values
    const todoInput = document.getElementById("todo-input");
    const todoDate = document.getElementById("todo-date");
    // const addBtn = document.getElementById("add-btn");

    if (validateInput(todoInput.value, todoDate.value)) {

        // Add to todos array
        const formTodo = { 
            id: Date.now(),
            task: todoInput.value, 
            date: todoDate.value, 
            completed: false 
        };
        
        todos.push(formTodo);

        // Display updated todos
        saveTodo();
        filterTodo();

        // Clear input fields
        todoInput.value = "";
        todoDate.value = "";
    }
}


function formatDate(dateStr) {
    if (!dateStr) return "";
    const [year, month, day] = dateStr.split("-");
    return `${day}-${month}-${year}`;
}


function displayTodo(list = todos) {
    const todoList = document.getElementById("todo-list");
    todoList.innerHTML = "";

    if (list.length === 0) {
        todoList.innerHTML = `
            <tr>
                <td colspan="4" class="!text-center text-yellow-600 py-4 italic">Where did all the quests go?</td>
            </tr>
        `;
        return;
    }

    list.forEach((todo) => {
        todoList.innerHTML += `
            <tr class="divide-x divide-orange-200">
                <td class="px-4 py-2 break-words text-amber-900">${todo.task}</td>
                <td class="px-4 py-2 break-words text-amber-900 !text-center">${formatDate(todo.date)}</td>
                <td class="px-4 py-2 break-words text-amber-900 italic !text-center">${todo.completed ? "Completed" : "Ongoing"}</td>
                <td class="px-4 py-2 space-x-1 break-words !text-center flex justify-center gap-2">
                    <button onclick="completeTodo(${todo.id})" class="bg-lime-600 hover:bg-lime-700 text-white px-2 py-1 rounded min-w-[30px] transition-colors duration-200">
                        <img src="${todo.completed ? 'images/undo.svg' : 'images/checkbox.svg'}" alt="${todo.completed ? "Undo" : "Complete"}" class="w-5 h-5 flex-shrink-0">
                    </button>
                    <button onclick="deleteTodo(${todo.id})" class="bg-orange-600 hover:bg-orange-700 text-white px-2 py-1 rounded min-w-[30px] transition-colors duration-200">
                    <img src="images/delete.svg" alt="Delete" class="w-5 h-5 flex-shrink-0">
                    </button>
                </td>
            </tr>
        `;
    });
}




function completeTodo(id) {
    const todo = todos.find(t => t.id === id);
    if (todo) todo.completed = !todo.completed;
    saveTodo();
    filterTodo();
}


function deleteTodo(id) {
    showConfirmPopup("Delete this quest?", () => {
        todos = todos.filter(todo => todo.id !== id);
        saveTodo();
        filterTodo();
    });
}




function filterTodo() {
    const sortValue = document.getElementById("sort").value;
    const filterValue = document.getElementById("filter").value;

    let list = [...todos]; // copy so we don’t mutate original

    // --- Sorting ---
    if (sortValue === "alpha-asc") {
        list.sort((a, b) => a.task.localeCompare(b.task));
    } else if (sortValue === "alpha-desc") {
        list.sort((a, b) => b.task.localeCompare(a.task));
    } else if (sortValue === "date-asc") {
        list.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortValue === "date-desc") {
        list.sort((a, b) => new Date(b.date) - new Date(a.date));
    }

    // --- Filtering ---
    if (filterValue === "ongoing") {
        list = list.filter(todo => !todo.completed);
    } else if (filterValue === "completed") {
        list = list.filter(todo => todo.completed);
    }

    // Display the final result
    displayTodo(list);
}


function validateInput(todo, date) {
    const errorMessage = document.getElementById("error-message");

    if (todo === "" || date === "") {
        errorMessage.textContent = "Fill in all fields, traveler!";
        errorMessage.classList.remove("hidden");
        return false;
    }

    // Clear error if valid
    errorMessage.textContent = "";
    errorMessage.classList.add("hidden");
    return true;
}



function saveTodo() {
    localStorage.setItem("todos", JSON.stringify(todos));
}


function loadTodo() {
    const stored = localStorage.getItem("todos");
    todos = stored ? JSON.parse(stored) : [];
    filterTodo();
}


function showConfirmPopup(message, onConfirm) {
    const popup = document.getElementById("confirmPopup");
    const msg = document.getElementById("confirmMessage");
    const yesBtn = document.getElementById("confirmYes");
    const noBtn = document.getElementById("confirmNo");
    const content = popup.querySelector("div");

    msg.textContent = message;

    // Show + animate in
    popup.classList.remove("hidden");
    requestAnimationFrame(() => {
        popup.classList.add("opacity-100");
        content.classList.remove("scale-95");
        content.classList.add("scale-100");
    });

    // Yes button
    yesBtn.onclick = () => {
        hidePopup(popup, content);
        onConfirm();
    };

    // No button
    noBtn.onclick = () => {
        hidePopup(popup, content);
    };
}

function hidePopup(popup, content) {
    popup.classList.remove("opacity-100");
    content.classList.remove("scale-100");
    content.classList.add("scale-95");

    popup.addEventListener("transitionend", () => {
        popup.classList.add("hidden");
    }, { once: true });
}



window.onload = function() {
    loadTodo();

    const dateInput = document.getElementById("todo-date");
    const today = new Date().toISOString().split("T")[0]; // "YYYY-MM-DD"
    dateInput.min = today;       // can't pick past dates
    dateInput.value = today;     // prefill with today
    
    //the list deleter
    document.getElementById("clearTodo").addEventListener("click", () => {
        showConfirmPopup("Remove all quests?", () => {
            todos = [];
            saveTodo();
            filterTodo();
        });
    });
};
