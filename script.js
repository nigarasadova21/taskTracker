
document.addEventListener('DOMContentLoaded', () => {
 
    const todoList = document.getElementById('todo-list'); 
    const addButton = document.getElementById('add-btn');           
    const todoInput = document.getElementById('todo-input');         
    const clearIcon = document.getElementById('clear-input');        
    const sortIcon = document.getElementById('sort-icon');           
    const sortDirectionIndicator = document.getElementById('sort-direction'); 
    
    let sortOrder = 'none'; 
    let draggedItem = null; 
    
   
    showTask(); 


    function createTodoItem(taskText) {
        const listItem = document.createElement('li');
        
       
        listItem.setAttribute('draggable', true);
        listItem.setAttribute('contenteditable', true); 
        
   
        listItem.textContent = taskText; 
        

        const deleteIcon = document.createElement('span'); 
        deleteIcon.classList.add('close-icon');             
        deleteIcon.innerHTML = '&#215;'; 
        deleteIcon.setAttribute('aria-label', 'Qeydi sil');
        
      
        deleteIcon.addEventListener('click', () => {
            listItem.remove();
            saveData(); 
        });
        
        listItem.appendChild(deleteIcon);
        addDragDropListeners(listItem); 
        
        
        listItem.addEventListener('blur', saveData); 
        listItem.addEventListener('keypress', (e) => {
             if (e.key === "Enter") {
                e.preventDefault(); 
                saveData();
                listItem.blur();
            }
        });
        
        return listItem;
    }

 
    addButton.addEventListener('click', () => { 
        const taskText = todoInput.value; 
        
        const newTodoItem = createTodoItem(taskText);
        
      
        todoInput.value = ""; 
        
       
        todoList.prepend(newTodoItem);
        
        saveData(); 
        sortOrder = 'none'; 
        sortDirectionIndicator.textContent = '↓'; 
        
        
        if (taskText.trim() === "") {
        
            setTimeout(() => {
                newTodoItem.focus(); 
            }, 50);
        }
    });

 
    clearIcon.addEventListener('click', () => { 
        todoInput.value = "";
        todoInput.focus();
    });

    sortIcon.addEventListener('click', () => { 
        const items = Array.from(todoList.children);
        
        if (items.length === 0) return; 

       
        if (sortOrder === 'none' || sortOrder === 'desc') {
            sortOrder = 'asc';
            sortDirectionIndicator.textContent = '↑'; 
        } else {
            sortOrder = 'desc';
            sortDirectionIndicator.textContent = '↓'; 
        }

        items.sort((a, b) => {
            
            const textA = a.textContent.replace('×', '').trim().toLowerCase(); 
            const textB = b.textContent.replace('×', '').trim().toLowerCase();

            if (sortOrder === 'asc') {
                return textA.localeCompare(textB); 
            } else {
                return textB.localeCompare(textA); 
            }
        });

        todoList.innerHTML = '';
        items.forEach(item => {
            todoList.appendChild(item);
        });
        
        saveData();
    });

   
    todoInput.addEventListener('keypress', (e) => { 
        if (e.key === 'Enter') {
            e.preventDefault();
            addButton.click();
        }
    });
    
   

    function saveData() {
        localStorage.setItem("todoData", todoList.innerHTML);
    }

    function showTask() {
        const savedData = localStorage.getItem("todoData");
        
        if (savedData) {
            todoList.innerHTML = savedData;
            
            
            todoList.querySelectorAll('li').forEach(li => {
                const deleteIcon = li.querySelector('.close-icon');
                if (deleteIcon) {
                     deleteIcon.addEventListener('click', () => {
                        li.remove();
                        saveData();
                    });
                }
                addDragDropListeners(li); 
                
               
                li.addEventListener('blur', saveData); 
                li.addEventListener('keypress', (e) => {
                    if (e.key === "Enter") {
                         e.preventDefault(); 
                         saveData();
                         li.blur(); 
                    }
                });
            });
        }
    }
    
   
    function addDragDropListeners(item) {
        item.addEventListener('dragstart', handleDragStart);
        item.addEventListener('dragover', handleDragOver);
        item.addEventListener('drop', handleDrop);
        item.addEventListener('dragend', handleDragEnd);
    }

    function handleDragStart(e) {
        draggedItem = this;
        e.dataTransfer.effectAllowed = 'move'; 
        setTimeout(() => this.style.opacity = '0.5', 0); // Sürüşməni vizual et
    }

    function handleDragOver(e) {
        e.preventDefault(); 
        const target = this;
        if (target === draggedItem || target.tagName !== 'LI') return;

        // Bütün elementlərdən əvvəlki vizual işarələri təmizlə
        todoList.querySelectorAll('li').forEach(li => li.classList.remove('drag-over-top', 'drag-over-bottom'));

        const rect = target.getBoundingClientRect();
        // Sıçanın li-nin yuxarı yarısında olub-olmadığını yoxla
        const isAfter = e.clientY > rect.top + rect.height / 2;

        // Yerləşdirmə yerini vizual olaraq göstər
        target.classList.add(isAfter ? 'drag-over-bottom' : 'drag-over-top');
    }

    function handleDrop(e) {
        e.preventDefault();
        if (draggedItem === this) return;

        const target = this;
        const isAfter = target.classList.contains('drag-over-bottom');

        if (isAfter) {
            
            todoList.insertBefore(draggedItem, target.nextSibling);
        } else {
          
            todoList.insertBefore(draggedItem, target);
        }
        
      
        todoList.querySelectorAll('li').forEach(li => li.classList.remove('drag-over-top', 'drag-over-bottom'));
        saveData();
    }

    function handleDragEnd() {
        this.style.opacity = '1'; 
        draggedItem = null;
        saveData();
       
        todoList.querySelectorAll('li').forEach(li => li.classList.remove('drag-over-top', 'drag-over-bottom'));
    }
});