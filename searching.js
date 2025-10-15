document.addEventListener('DOMContentLoaded', function() {
    // DOM Elements
    const arraySizeSlider = document.getElementById('array-size');
    const arraySizeValue = document.getElementById('array-size-value');
    const algorithmSelect = document.getElementById('algorithm');
    const targetValueInput = document.getElementById('target-value');
    const generateBtn = document.getElementById('generate-btn');
    const searchBtn = document.getElementById('search-btn');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const resetBtn = document.getElementById('reset-btn');
    const speedSelect = document.getElementById('speed');
    const arrayContainer = document.getElementById('array-container');
    const statusElement = document.getElementById('status');
    const comparisonsElement = document.getElementById('comparisons');
    const stepCountElement = document.getElementById('step-count');
    const timeComplexityElement = document.getElementById('time-complexity');
    const spaceComplexityElement = document.getElementById('space-complexity');
    
    // Tab elements
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabPanes = document.querySelectorAll('.tab-pane');
    
    // Algorithm information with complexity
    const algorithmInfo = {
        linear: {
            description: `<p>Linear search is a simple searching algorithm that checks each element in the list sequentially until the target element is found or the list ends.</p>
                         <p>It works on both sorted and unsorted arrays and is the most basic search algorithm.</p>`,
            pseudocode: `function linearSearch(array, target):
    for each element in array:
        if element == target:
            return element's index
    return -1`,
            usage: `<p>Use Linear Search when:</p>
                   <ul>
                       <li>The list is small or unsorted</li>
                       <li>You need a simple implementation</li>
                       <li>You need to find all occurrences of an element</li>
                   </ul>`,
            complexity: `<p><strong>Time Complexity:</strong></p>
                        <ul>
                            <li>Best case: O(1) - when the target is the first element</li>
                            <li>Average case: O(n)</li>
                            <li>Worst case: O(n) - when the target is not present or is the last element</li>
                        </ul>
                        <p><strong>Space Complexity:</strong> O(1) - it uses a constant amount of additional space</p>`
        },
        binary: {
            description: `<p>Binary search is an efficient algorithm for finding an item from a sorted list of items. It works by repeatedly dividing in half the portion of the list that could contain the item, until you've narrowed down the possible locations to just one.</p>
                         <p>The array must be sorted for binary search to work.</p>`,
            pseudocode: `function binarySearch(array, target):
    left = 0
    right = length(array) - 1
    
    while left <= right:
        middle = floor((left + right) / 2)
        if array[middle] == target:
            return middle
        else if array[middle] < target:
            left = middle + 1
        else:
            right = middle - 1
    return -1`,
            usage: `<p>Use Binary Search when:</p>
                   <ul>
                       <li>The list is large and sorted</li>
                       <li>You need efficient searching (logarithmic time)</li>
                       <li>Random access to elements is possible</li>
                   </ul>`,
            complexity: `<p><strong>Time Complexity:</strong></p>
                        <ul>
                            <li>Best case: O(1) - when the target is the middle element</li>
                            <li>Average case: O(log n)</li>
                            <li>Worst case: O(log n)</li>
                        </ul>
                        <p><strong>Space Complexity:</strong></p>
                        <ul>
                            <li>Iterative implementation: O(1)</li>
                            <li>Recursive implementation: O(log n) due to call stack</li>
                        </ul>`
        },
        jump: {
            description: `<p>Jump search is a searching algorithm for sorted arrays. The basic idea is to check fewer elements by jumping ahead by fixed steps or skipping some elements in place of searching all elements.</p>
                         <p>It works by first checking elements at fixed intervals (jumps) and then performing a linear search in the identified block.</p>`,
            pseudocode: `function jumpSearch(array, target):
    n = length(array)
    step = floor(sqrt(n))
    prev = 0
    
    // Jump phase
    while array[min(prev + step, n) - 1] < target:
        prev += step
        if prev >= n:
            return -1
    
    // Linear search phase
    for i from prev to min(prev + step, n):
        if array[i] == target:
            return i
    
    return -1`,
            usage: `<p>Use Jump Search when:</p>
                   <ul>
                       <li>The list is large and sorted</li>
                       <li>You want better performance than linear search but simpler than binary search</li>
                       <li>The cost of jumping back is less than the cost of comparison</li>
                   </ul>`,
            complexity: `<p><strong>Time Complexity:</strong></p>
                        <ul>
                            <li>Best case: O(1) - when the target is the first element checked</li>
                            <li>Average case: O(√n)</li>
                            <li>Worst case: O(√n)</li>
                        </ul>
                        <p><strong>Space Complexity:</strong> O(1) - it uses a constant amount of additional space</p>`
        }
    };

    // State variables
    let array = [];
    let steps = [];
    let currentStep = 0;
    let isSearching = false;
    let searchInterval = null;
    let sortedArray = false;

    // Initialize
    updateAlgorithmInfo();
    generateArray();
    
    // Event Listeners
    arraySizeSlider.addEventListener('input', function() {
        arraySizeValue.textContent = this.value;
    });
    
    algorithmSelect.addEventListener('change', function() {
        updateAlgorithmInfo();
        if (this.value === 'binary' || this.value === 'jump') {
            sortedArray = true;
            generateArray(true);
        } else {
            sortedArray = false;
            generateArray();
        }
    });
    
    generateBtn.addEventListener('click', function() {
        if (algorithmSelect.value === 'binary' || algorithmSelect.value === 'jump') {
            generateArray(true);
        } else {
            generateArray();
        }
    });
    
    searchBtn.addEventListener('click', startSearch);
    prevBtn.addEventListener('click', prevStep);
    nextBtn.addEventListener('click', nextStep);
    resetBtn.addEventListener('click', resetVisualization);
    
    // Tab functionality
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const tabId = this.getAttribute('data-tab');
            
            // Update active tab button
            tabButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Update active tab pane
            tabPanes.forEach(pane => pane.classList.remove('active'));
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Functions
    function generateArray(sorted = false) {
        resetVisualization();
        
        const size = parseInt(arraySizeSlider.value);
        array = [];
        
        // Generate random array with unique values
        const min = 1;
        const max = 100;
        const step = Math.floor((max - min) / size);
        
        for (let i = 0; i < size; i++) {
            // Ensure unique values by using stepped range with small random variation
            const baseValue = min + (i * step);
            const variation = Math.floor(Math.random() * (step / 2));
            const value = Math.min(max, baseValue + variation);
            array.push(value);
        }
        
        // If sorted is required, sort the array
        if (sorted) {
            array.sort((a, b) => a - b);
        } else {
            // Shuffle the array for unsorted algorithms
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
        }
        
        renderArray();
        updateStatus('Ready: Array generated. Set target value and click "Start Search"');
    }
    
    function renderArray(highlightIndices = [], currentIndex = -1, rangeIndices = []) {
        arrayContainer.innerHTML = '';
        
        array.forEach((value, index) => {
            const element = document.createElement('div');
            element.className = 'array-element';
            
            // Set element class based on state
            if (highlightIndices.includes(index)) {
                if (array[index] === parseInt(targetValueInput.value)) {
                    element.classList.add('found');
                } else {
                    element.classList.add('checking');
                }
            } else if (currentIndex === index) {
                element.classList.add('current');
            } else if (rangeIndices.length > 0 && index >= rangeIndices[0] && index <= rangeIndices[1]) {
                element.classList.add('range');
            } else {
                element.classList.add('default');
            }
            
            // Add value and index
            element.innerHTML = `
                <div class="value">${value}</div>
                <div class="index">${index}</div>
            `;
            
            arrayContainer.appendChild(element);
        });
    }
    
    function updateAlgorithmInfo() {
        const algorithm = algorithmSelect.value;
        const info = algorithmInfo[algorithm];
        
        document.getElementById('algorithm-description').innerHTML = info.description;
        document.getElementById('algorithm-pseudocode').textContent = info.pseudocode;
        document.getElementById('algorithm-usage').innerHTML = info.usage;
        document.getElementById('algorithm-complexity').innerHTML = info.complexity;
        
        // Update the info panel with current complexity
        const timeComplexityMatch = info.complexity.match(/Time Complexity:.*?(O\([^)]+\))/is);
        const spaceComplexityMatch = info.complexity.match(/Space Complexity:.*?(O\([^)]+\))/is);
        
        if (timeComplexityMatch && timeComplexityMatch[1]) {
            timeComplexityElement.innerHTML = 
                `<i class="fas fa-stopwatch"></i> Time: ${timeComplexityMatch[1]}`;
        }
        
        if (spaceComplexityMatch && spaceComplexityMatch[1]) {
            spaceComplexityElement.innerHTML = 
                `<i class="fas fa-memory"></i> Space: ${spaceComplexityMatch[1]}`;
        }
    }
    
    function startSearch() {
        if (isSearching) return;
        
        const target = parseInt(targetValueInput.value);
        if (isNaN(target)) {
            updateStatus('Error: Please enter a valid target value', 'error');
            return;
        }
        
        resetVisualization(false);
        isSearching = true;
        
        const algorithm = algorithmSelect.value;
        steps = [];
        
        // Generate steps based on algorithm
        switch (algorithm) {
            case 'linear':
                linearSearchSteps(array, target);
                break;
            case 'binary':
                binarySearchSteps(array, target);
                break;
            case 'jump':
                jumpSearchSteps(array, target);
                break;
        }
        
        currentStep = 0;
        updateControls();
        updateStatus(`Searching for ${target} using ${algorithmSelect.options[algorithmSelect.selectedIndex].text}...`);
        
        if (steps.length > 0) {
            renderStep();
        }
    }
    
    function linearSearchSteps(array, target) {
        for (let i = 0; i < array.length; i++) {
            steps.push({
                action: 'check',
                index: i,
                comparisons: i + 1,
                message: `Checking index ${i} (value: ${array[i]})`
            });
            
            if (array[i] === target) {
                steps.push({
                    action: 'found',
                    index: i,
                    comparisons: i + 1,
                    message: `Found target at index ${i}!`
                });
                return;
            }
        }
        
        steps.push({
            action: 'not-found',
            comparisons: array.length,
            message: 'Target not found in the array'
        });
    }
    
    function binarySearchSteps(array, target) {
        let left = 0;
        let right = array.length - 1;
        let comparisons = 0;
        
        while (left <= right) {
            const mid = Math.floor((left + right) / 2);
            comparisons++;
            
            steps.push({
                action: 'check',
                index: mid,
                left: left,
                right: right,
                comparisons: comparisons,
                message: `Checking middle index ${mid} (value: ${array[mid]}) between ${left} and ${right}`
            });
            
            if (array[mid] === target) {
                steps.push({
                    action: 'found',
                    index: mid,
                    comparisons: comparisons,
                    message: `Found target at index ${mid}!`
                });
                return;
            } else if (array[mid] < target) {
                steps.push({
                    action: 'move-right',
                    left: mid + 1,
                    right: right,
                    comparisons: comparisons,
                    message: `Target is higher than ${array[mid]}, searching right half (${mid + 1} to ${right})`
                });
                left = mid + 1;
            } else {
                steps.push({
                    action: 'move-left',
                    left: left,
                    right: mid - 1,
                    comparisons: comparisons,
                    message: `Target is lower than ${array[mid]}, searching left half (${left} to ${mid - 1})`
                });
                right = mid - 1;
            }
        }
        
        steps.push({
            action: 'not-found',
            comparisons: comparisons,
            message: 'Target not found in the array'
        });
    }
    
    function jumpSearchSteps(array, target) {
        const n = array.length;
        const step = Math.floor(Math.sqrt(n));
        let prev = 0;
        let comparisons = 0;
        
        // Jump phase
        while (prev < n && array[Math.min(prev + step, n) - 1] < target) {
            comparisons++;
            steps.push({
                action: 'jump',
                prev: prev,
                current: Math.min(prev + step, n) - 1,
                comparisons: comparisons,
                message: `Jumping to index ${Math.min(prev + step, n) - 1} (value: ${array[Math.min(prev + step, n) - 1]})`
            });
            
            prev += step;
            
            if (prev >= n) {
                steps.push({
                    action: 'not-found',
                    comparisons: comparisons,
                    message: 'Target not found in the array'
                });
                return;
            }
        }
        
        // Linear search phase
        const start = prev;
        const end = Math.min(prev + step, n);
        
        steps.push({
            action: 'linear-start',
            start: start,
            end: end - 1,
            comparisons: comparisons,
            message: `Performing linear search from index ${start} to ${end - 1}`
        });
        
        for (let i = start; i < end; i++) {
            comparisons++;
            steps.push({
                action: 'check',
                index: i,
                comparisons: comparisons,
                message: `Checking index ${i} (value: ${array[i]}) in the block`
            });
            
            if (array[i] === target) {
                steps.push({
                    action: 'found',
                    index: i,
                    comparisons: comparisons,
                    message: `Found target at index ${i}!`
                });
                return;
            }
        }
        
        steps.push({
            action: 'not-found',
            comparisons: comparisons,
            message: 'Target not found in the array'
        });
    }
    
    function renderStep() {
        if (currentStep >= steps.length) return;
        
        const step = steps[currentStep];
        let highlightIndices = [];
        let currentIndex = -1;
        let rangeIndices = [];
        
        comparisonsElement.textContent = `Comparisons: ${step.comparisons}`;
        stepCountElement.textContent = `Step: ${currentStep + 1}/${steps.length}`;
        updateStatus(step.message);
        
        switch (step.action) {
            case 'check':
                highlightIndices = [step.index];
                currentIndex = step.index;
                break;
            case 'found':
                highlightIndices = [step.index];
                break;
            case 'move-left':
            case 'move-right':
                rangeIndices = [step.left, step.right];
                break;
            case 'jump':
                currentIndex = step.current;
                break;
            case 'linear-start':
                rangeIndices = [step.start, step.end];
                break;
        }
        
        renderArray(highlightIndices, currentIndex, rangeIndices);
    }

    function prevStep() {
        if (currentStep > 0) {
            currentStep--;
            renderStep();
            updateControls();
        }
    }

    function nextStep() {
        if (currentStep < steps.length - 1) {
            currentStep++;
            renderStep();
            updateControls();
        } else {
            isSearching = false;
            updateControls();
            const lastStep = steps[steps.length - 1];
            if (lastStep.action === 'found') {
                updateStatus(`Search complete! ${lastStep.message}`, 'success');
            } else {
                updateStatus(`Search complete! ${lastStep.message}`, 'error');
            }
        }
    }

    function resetVisualization(resetArray = true) {
        clearInterval(searchInterval);
        isSearching = false;
        steps = [];
        currentStep = 0;
        
        if (resetArray && array.length > 0) {
            renderArray();
        } else {
            renderArray([], -1, []);
        }
        
        comparisonsElement.textContent = 'Comparisons: 0';
        stepCountElement.textContent = 'Step: 0/0';
        updateStatus('Ready: Generate an array and select a target value');
        updateControls();
    }

    function updateControls() {
        searchBtn.disabled = isSearching;
        generateBtn.disabled = isSearching;
        prevBtn.disabled = !isSearching || currentStep === 0;
        nextBtn.disabled = !isSearching || currentStep >= steps.length - 1;
        
        if (isSearching) {
            searchBtn.innerHTML = '<i class="fas fa-sync-alt"></i> Restart';
        } else {
            searchBtn.innerHTML = '<i class="fas fa-play"></i> Start Search';
        }
    }

    function updateStatus(message, type = 'info') {
        let icon = '<i class="fas fa-info-circle"></i>';
        let color = 'var(--info-color)';
        
        switch (type) {
            case 'success':
                icon = '<i class="fas fa-check-circle"></i>';
                color = 'var(--success-color)';
                break;
            case 'error':
                icon = '<i class="fas fa-exclamation-circle"></i>';
                color = 'var(--danger-color)';
                break;
            case 'warning':
                icon = '<i class="fas fa-exclamation-triangle"></i>';
                color = 'var(--warning-color)';
                break;
        }
        
        statusElement.innerHTML = `${icon} ${message}`;
        statusElement.style.color = color;
    }
});