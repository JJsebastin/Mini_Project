// DOM Elements
const arrayContainer = document.getElementById('array-container');
const generateArrayBtn = document.getElementById('generate-array');
const sortBtn = document.getElementById('sort-array');
const pauseBtn = document.getElementById('pause-btn');
const stepSortBtn = document.getElementById('step-sort');
const resetBtn = document.getElementById('reset-btn');
const prevStepBtn = document.getElementById('prev-step');
const nextStepBtn = document.getElementById('next-step');
const algorithmSelect = document.getElementById('algorithm-select');
const arraySizeSlider = document.getElementById('array-size');
const speedControl = document.getElementById('speed-control');
const sizeValue = document.getElementById('size-value');
const speedValue = document.getElementById('speed-value');
const comparisonCount = document.getElementById('comparison-count');
const swapCount = document.getElementById('swap-count');
const timeTaken = document.getElementById('time-taken');
const currentStepDisplay = document.getElementById('current-step');
const explanationContent = document.getElementById('explanation');
const algorithmTitle = document.getElementById('algorithm-title');
const timeComplexity = document.getElementById('time-complexity');
const spaceComplexity = document.getElementById('space-complexity');
const stability = document.getElementById('stability');
const algorithmDescription = document.getElementById('algorithm-description');
const pseudocode = document.getElementById('pseudocode');
const useCasesList = document.getElementById('use-cases-list');
const customArrayInput = document.getElementById('custom-array-input');
const setCustomArrayBtn = document.getElementById('set-custom-array');

// Global Variables
let array = [];
let isSorting = false;
let isPaused = false;
let sortingAlgorithm = null;
let sortingSteps = [];
let currentStep = 0;
let comparisons = 0;
let swaps = 0;
let startTime = 0;
let animationSpeed = 50;
let stepHistory = [];
let arrayType = 'random';

// Algorithm Information
const algorithmInfo = {
    bubble: {
        title: "Bubble Sort",
        timeComplexity: "O(n²)",
        spaceComplexity: "O(1)",
        stability: "Stable",
        description: "Bubble Sort is a simple sorting algorithm that repeatedly steps through the list, compares adjacent elements and swaps them if they are in the wrong order. The pass through the list is repeated until the list is sorted.",
        pseudocode: `procedure bubbleSort(A : list of sortable items)
    n := length(A)
    repeat
        swapped := false
        for i := 1 to n-1 inclusive do
            if A[i-1] > A[i] then
                swap(A[i-1], A[i])
                swapped := true
            end if
        end for
        n := n - 1
    until not swapped
end procedure`,
        useCases: [
            "Educational purposes to introduce sorting algorithms",
            "When simplicity is more important than efficiency",
            "For nearly sorted data (with optimized version)"
        ]
    },
    selection: {
        title: "Selection Sort",
        timeComplexity: "O(n²)",
        spaceComplexity: "O(1)",
        stability: "Unstable",
        description: "Selection Sort divides the input list into two parts: a sorted sublist of items which is built up from left to right and a sublist of the remaining unsorted items. It repeatedly selects the smallest (or largest) element from the unsorted sublist and moves it to the end of the sorted sublist.",
        pseudocode: `procedure selectionSort(A : list of sortable items)
    n := length(A)
    for i := 0 to n-2 inclusive do
        minIndex := i
        for j := i+1 to n-1 inclusive do
            if A[j] < A[minIndex] then
                minIndex := j
            end if
        end for
        if minIndex != i then
            swap(A[i], A[minIndex])
        end if
    end for
end procedure`,
        useCases: [
            "When memory writes are expensive (minimizes swaps)",
            "For small datasets",
            "When simplicity is preferred over efficiency"
        ]
    },
    insertion: {
        title: "Insertion Sort",
        timeComplexity: "O(n²) worst, O(n) best",
        spaceComplexity: "O(1)",
        stability: "Stable",
        description: "Insertion Sort builds the final sorted array one item at a time. It is much less efficient on large lists than more advanced algorithms, but has advantages for small data sets or data sets that are already substantially sorted.",
        pseudocode: `procedure insertionSort(A : list of sortable items)
    n := length(A)
    for i := 1 to n-1 inclusive do
        key := A[i]
        j := i - 1
        while j >= 0 and A[j] > key do
            A[j+1] := A[j]
            j := j - 1
        end while
        A[j+1] := key
    end for
end procedure`,
        useCases: [
            "For small datasets",
            "When the list is nearly sorted",
            "Online algorithms where new elements are added to a sorted list"
        ]
    },
    merge: {
        title: "Merge Sort",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(n)",
        stability: "Stable",
        description: "Merge Sort is a divide and conquer algorithm that divides the input array into two halves, recursively sorts each half, and then merges the two sorted halves. It's an efficient, general-purpose, comparison-based sorting algorithm.",
        pseudocode: `procedure mergeSort(A : list of sortable items)
    if length(A) <= 1 then
        return A
    end if
    
    middle := length(A) / 2
    left := mergeSort(A[0..middle-1])
    right := mergeSort(A[middle..length(A)-1])
    
    return merge(left, right)
end procedure

procedure merge(left, right)
    result := []
    while left is not empty and right is not empty do
        if first(left) <= first(right) then
            append first(left) to result
            left := rest(left)
        else
            append first(right) to result
            right := rest(right)
        end if
    end while
    
    append remaining elements of left to result
    append remaining elements of right to result
    
    return result
end procedure`,
        useCases: [
            "When stable sorting is required",
            "For sorting linked lists",
            "When worst-case O(n log n) performance is needed"
        ]
    },
    quick: {
        title: "Quick Sort",
        timeComplexity: "O(n log n) avg, O(n²) worst",
        spaceComplexity: "O(log n)",
        stability: "Unstable",
        description: "Quick Sort is a divide and conquer algorithm that selects a 'pivot' element from the array and partitions the other elements into two sub-arrays according to whether they are less than or greater than the pivot. The sub-arrays are then sorted recursively.",
        pseudocode: `procedure quickSort(A : list of sortable items, low, high)
    if low < high then
        p := partition(A, low, high)
        quickSort(A, low, p - 1)
        quickSort(A, p + 1, high)
    end if
end procedure

procedure partition(A, low, high)
    pivot := A[high]
    i := low
    for j := low to high-1 inclusive do
        if A[j] < pivot then
            swap(A[i], A[j])
            i := i + 1
        end if
    end for
    swap(A[i], A[high])
    return i
end procedure`,
        useCases: [
            "General-purpose sorting when stability isn't required",
            "When average-case performance matters more than worst-case",
            "In-place sorting with good cache performance"
        ]
    },
    heap: {
        title: "Heap Sort",
        timeComplexity: "O(n log n)",
        spaceComplexity: "O(1)",
        stability: "Unstable",
        description: "Heap Sort is a comparison-based sorting algorithm that uses a binary heap data structure. It divides its input into a sorted and an unsorted region, and it iteratively shrinks the unsorted region by extracting the largest element and moving that to the sorted region.",
        pseudocode: `procedure heapSort(A : list of sortable items)
    n := length(A)
    
    // Build max heap
    for i := floor(n/2) - 1 downto 0 do
        heapify(A, n, i)
    end for
    
    // Extract elements from heap one by one
    for i := n-1 downto 1 do
        swap(A[0], A[i])
        heapify(A, i, 0)
    end for
end procedure

procedure heapify(A, n, i)
    largest := i
    left := 2*i + 1
    right := 2*i + 2
    
    if left < n and A[left] > A[largest] then
        largest := left
    end if
    
    if right < n and A[right] > A[largest] then
        largest := right
    end if
    
    if largest != i then
        swap(A[i], A[largest])
        heapify(A, n, largest)
    end if
end procedure`,
        useCases: [
            "When worst-case O(n log n) performance is needed",
            "When in-place sorting is required with guaranteed performance",
            "In systems with limited memory (in-place)"
        ]
    }
};

// Initialize the application
function init() {
    // Set up event listeners
    setupEventListeners();
    
    // Generate initial array
    generateArray();
    
    // Update algorithm information
    updateAlgorithmInfo();
}

// Set up event listeners
function setupEventListeners() {
    // Generate new array button
    generateArrayBtn.addEventListener('click', generateArray);
    
    // Sort button
    sortBtn.addEventListener('click', startSorting);
    
    // Pause button
    pauseBtn.addEventListener('click', togglePause);
    
    // Step sort button
    stepSortBtn.addEventListener('click', stepSort);
    
    // Reset button
    resetBtn.addEventListener('click', resetVisualization);
    
    // Previous step button
    prevStepBtn.addEventListener('click', prevStep);
    
    // Next step button
    nextStepBtn.addEventListener('click', nextStep);
    
    // Algorithm select dropdown
    algorithmSelect.addEventListener('change', updateAlgorithmInfo);
    
    // Array size slider
    arraySizeSlider.addEventListener('input', () => {
        sizeValue.textContent = arraySizeSlider.value;
        if (!isSorting) {
            generateArray();
        }
    });
    
    // Speed control slider
    speedControl.addEventListener('input', () => {
        speedValue.textContent = speedControl.value;
        animationSpeed = 110 - speedControl.value; // Invert speed (higher value = slower)
    });
    
    // Array type radio buttons
    document.querySelectorAll('input[name="array-type"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            arrayType = e.target.value;
            if (!isSorting) {
                generateArray();
            }
        });
    });
    
    // Custom array input
    setCustomArrayBtn.addEventListener('click', setCustomArray);
}

// Generate a new array based on selected type
function generateArray() {
    if (isSorting) return;
    
    const size = parseInt(arraySizeSlider.value);
    array = [];
    
    switch (arrayType) {
        case 'random':
            for (let i = 0; i < size; i++) {
                array.push(Math.floor(Math.random() * 100) + 5);
            }
            break;
            
        case 'nearly-sorted':
            // Generate sorted array
            for (let i = 0; i < size; i++) {
                array.push(Math.floor((i * 100) / size) + 5);
            }
            // Add some randomness
            for (let i = 0; i < size / 10; i++) {
                const idx1 = Math.floor(Math.random() * size);
                const idx2 = Math.floor(Math.random() * size);
                [array[idx1], array[idx2]] = [array[idx2], array[idx1]];
            }
            break;
            
        case 'reverse-sorted':
            for (let i = 0; i < size; i++) {
                array.push(Math.floor(((size - i) * 100) / size) + 5);
            }
            break;
            
        case 'few-unique':
            const uniqueValues = [10, 30, 50, 70, 90];
            for (let i = 0; i < size; i++) {
                array.push(uniqueValues[Math.floor(Math.random() * uniqueValues.length)]);
            }
            break;
    }
    
    renderArray();
    resetStats();
    resetStepControls();
}

// Set custom array from input
function setCustomArray() {
    if (isSorting) return;
    
    try {
        const input = customArrayInput.value.trim();
        if (!input) return;
        
        const newArray = input.split(',').map(num => {
            const parsed = parseInt(num.trim());
            if (isNaN(parsed)) throw new Error("Invalid number");
            return parsed;
        });
        
        if (newArray.length < 5 || newArray.length > 100) {
            throw new Error("Array size must be between 5 and 100");
        }
        
        array = newArray;
        arraySizeSlider.value = array.length;
        sizeValue.textContent = array.length;
        renderArray();
        resetStats();
        resetStepControls();
    } catch (error) {
        alert(`Error: ${error.message}`);
    }
}

// Render the array as bars
function renderArray(highlightIndices = [], pivotIndex = -1, sortedIndices = []) {
    arrayContainer.innerHTML = '';
    const maxHeight = Math.max(...array);
    
    array.forEach((value, index) => {
        const bar = document.createElement('div');
        bar.className = 'array-bar';
        bar.style.height = `${(value / maxHeight) * 100}%`;
        
        // Add tooltip with value
        bar.setAttribute('title', value);
        
        if (highlightIndices.includes(index)) {
            bar.classList.add('comparing');
        }
        
        if (index === pivotIndex) {
            bar.classList.add('pivot');
        }
        
        if (sortedIndices.includes(index)) {
            bar.classList.add('sorted');
        }
        
        arrayContainer.appendChild(bar);
    });
}

// Reset statistics
function resetStats() {
    comparisons = 0;
    swaps = 0;
    updateStats();
    timeTaken.textContent = '0ms';
}

// Update statistics display
function updateStats() {
    comparisonCount.textContent = comparisons;
    swapCount.textContent = swaps;
    
    if (isSorting) {
        const elapsed = performance.now() - startTime;
        timeTaken.textContent = `${Math.floor(elapsed)}ms`;
    }
}

// Start the sorting process
function startSorting() {
    if (isSorting) return;
    
    isSorting = true;
    startTime = performance.now();
    sortingSteps = [];
    currentStep = 0;
    stepHistory = [];
    
    // Disable controls
    generateArrayBtn.disabled = true;
    sortBtn.disabled = true;
    stepSortBtn.disabled = true;
    resetBtn.disabled = true;
    algorithmSelect.disabled = true;
    arraySizeSlider.disabled = true;
    pauseBtn.disabled = false;
    
    // Get selected algorithm
    const algorithm = algorithmSelect.value;
    
    // Reset stats
    resetStats();
    
    // Create a copy of the array for sorting
    const arrayCopy = [...array];
    
    // Execute the selected algorithm to generate steps
    switch (algorithm) {
        case 'bubble':
            bubbleSort(arrayCopy);
            break;
        case 'selection':
            selectionSort(arrayCopy);
            break;
        case 'insertion':
            insertionSort(arrayCopy);
            break;
        case 'merge':
            mergeSort(arrayCopy, 0, arrayCopy.length - 1);
            break;
        case 'quick':
            quickSort(arrayCopy, 0, arrayCopy.length - 1);
            break;
        case 'heap':
            heapSort(arrayCopy);
            break;
    }
    
    // Add final step where all elements are sorted
    sortingSteps.push({
        array: [...arrayCopy],
        highlight: [],
        pivot: -1,
        sorted: Array.from({length: arrayCopy.length}, (_, i) => i),
        comparison: comparisons,
        swap: swaps,
        description: "Sorting complete! All elements are now in their correct positions."
    });
    
    // Start visualization
    visualizeSorting();
}

// Toggle pause state
function togglePause() {
    isPaused = !isPaused;
    pauseBtn.innerHTML = isPaused ? 
        '<i class="fas fa-play"></i> Resume' : 
        '<i class="fas fa-pause"></i> Pause';
    
    if (!isPaused) {
        visualizeSorting();
    }
}

// Visualize the sorting steps
async function visualizeSorting() {
    for (; currentStep < sortingSteps.length; currentStep++) {
        if (isPaused) break;
        
        const step = sortingSteps[currentStep];
        
        // Update array and visualization
        array = [...step.array];
        renderArray(step.highlight, step.pivot, step.sorted);
        
        // Update stats
        comparisons = step.comparison;
        swaps = step.swap;
        updateStats();
        
        // Update current step display
        currentStepDisplay.textContent = `${currentStep + 1}/${sortingSteps.length}`;
        
        // Update explanation
        explanationContent.innerHTML = `<p>${step.description}</p>`;
        
        // Add to step history
        stepHistory.push({
            array: [...step.array],
            highlight: [...step.highlight],
            pivot: step.pivot,
            sorted: [...step.sorted],
            comparison: step.comparison,
            swap: step.swap,
            description: step.description
        });
        
        // Wait for the specified delay
        await new Promise(resolve => setTimeout(resolve, animationSpeed));
    }
    
    // If we reached the end (not paused)
    if (currentStep >= sortingSteps.length && !isPaused) {
        finishSorting();
    }
}

// Finish sorting process
function finishSorting() {
    isSorting = false;
    isPaused = false;
    
    // Enable controls
    generateArrayBtn.disabled = false;
    sortBtn.disabled = false;
    stepSortBtn.disabled = false;
    resetBtn.disabled = false;
    algorithmSelect.disabled = false;
    arraySizeSlider.disabled = false;
    pauseBtn.disabled = true;
    pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    
    // Enable step controls
    prevStepBtn.disabled = false;
    nextStepBtn.disabled = false;
}

// Reset visualization
function resetVisualization() {
    if (isSorting) {
        isSorting = false;
        isPaused = false;
        
        // Enable controls
        generateArrayBtn.disabled = false;
        sortBtn.disabled = false;
        stepSortBtn.disabled = false;
        resetBtn.disabled = false;
        algorithmSelect.disabled = false;
        arraySizeSlider.disabled = false;
        pauseBtn.disabled = true;
        pauseBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
    }
    
    // Reset array to original state
    generateArray();
    resetStepControls();
}

// Step through sorting manually
function stepSort() {
    if (isSorting) return;
    
    isSorting = true;
    startTime = performance.now();
    sortingSteps = [];
    currentStep = 0;
    stepHistory = [];
    
    // Disable controls
    generateArrayBtn.disabled = true;
    sortBtn.disabled = true;
    stepSortBtn.disabled = true;
    resetBtn.disabled = true;
    algorithmSelect.disabled = true;
    arraySizeSlider.disabled = true;
    pauseBtn.disabled = true;
    
    // Enable step controls
    prevStepBtn.disabled = false;
    nextStepBtn.disabled = false;
    
    // Get selected algorithm
    const algorithm = algorithmSelect.value;
    
    // Reset stats
    resetStats();
    
    // Create a copy of the array for sorting
    const arrayCopy = [...array];
    
    // Execute the selected algorithm to generate steps
    switch (algorithm) {
        case 'bubble':
            bubbleSort(arrayCopy);
            break;
        case 'selection':
            selectionSort(arrayCopy);
            break;
        case 'insertion':
            insertionSort(arrayCopy);
            break;
        case 'merge':
            mergeSort(arrayCopy, 0, arrayCopy.length - 1);
            break;
        case 'quick':
            quickSort(arrayCopy, 0, arrayCopy.length - 1);
            break;
        case 'heap':
            heapSort(arrayCopy);
            break;
    }
    
    // Add final step where all elements are sorted
    sortingSteps.push({
        array: [...arrayCopy],
        highlight: [],
        pivot: -1,
        sorted: Array.from({length: arrayCopy.length}, (_, i) => i),
        comparison: comparisons,
        swap: swaps,
        description: "Sorting complete! All elements are now in their correct positions."
    });
    
    // Show first step
    showStep(0);
}

// Show specific step
function showStep(stepIndex) {
    if (stepIndex < 0 || stepIndex >= sortingSteps.length) return;
    
    currentStep = stepIndex;
    const step = sortingSteps[currentStep];
    
    // Update array and visualization
    array = [...step.array];
    renderArray(step.highlight, step.pivot, step.sorted);
    
    // Update stats
    comparisons = step.comparison;
    swaps = step.swap;
    updateStats();
    
    // Update current step display
    currentStepDisplay.textContent = `${currentStep + 1}/${sortingSteps.length}`;
    
    // Update explanation
    explanationContent.innerHTML = `<p>${step.description}</p>`;
    
    // Update step history if this is a new step
    if (stepHistory.length <= currentStep) {
        stepHistory.push({
            array: [...step.array],
            highlight: [...step.highlight],
            pivot: step.pivot,
            sorted: [...step.sorted],
            comparison: step.comparison,
            swap: step.swap,
            description: step.description
        });
    }
    
    // Update step buttons state
    prevStepBtn.disabled = currentStep <= 0;
    nextStepBtn.disabled = currentStep >= sortingSteps.length - 1;
}

// Go to previous step
function prevStep() {
    if (currentStep > 0) {
        showStep(currentStep - 1);
    }
}

// Go to next step
function nextStep() {
    if (currentStep < sortingSteps.length - 1) {
        showStep(currentStep + 1);
    } else {
        finishSorting();
    }
}

// Reset step controls
function resetStepControls() {
    prevStepBtn.disabled = true;
    nextStepBtn.disabled = true;
    currentStepDisplay.textContent = '0/0';
    explanationContent.innerHTML = '<p>Select an algorithm and click "Sort" or "Step" to begin visualization.</p>';
}

// Update algorithm information display
function updateAlgorithmInfo() {
    const algorithm = algorithmSelect.value;
    const info = algorithmInfo[algorithm];
    
    algorithmTitle.textContent = info.title;
    timeComplexity.textContent = info.timeComplexity;
    spaceComplexity.textContent = info.spaceComplexity;
    stability.textContent = info.stability;
    algorithmDescription.textContent = info.description;
    pseudocode.textContent = info.pseudocode;
    
    // Update use cases
    useCasesList.innerHTML = '';
    info.useCases.forEach(useCase => {
        const li = document.createElement('li');
        li.textContent = useCase;
        useCasesList.appendChild(li);
    });
}

/* Sorting Algorithms with Step Generation */

// Bubble Sort
function bubbleSort(arr) {
    let n = arr.length;
    let sortedIndices = [];
    
    for (let i = 0; i < n - 1; i++) {
        let swapped = false;
        
        for (let j = 0; j < n - i - 1; j++) {
            // Compare step
            sortingSteps.push({
                array: [...arr],
                highlight: [j, j + 1],
                pivot: -1,
                sorted: [...sortedIndices],
                comparison: comparisons + 1,
                swap: swaps,
                description: `Comparing elements at indices ${j} (${arr[j]}) and ${j + 1} (${arr[j + 1]})...`
            });
            comparisons++;
            
            if (arr[j] > arr[j + 1]) {
                // Swap step
                [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
                swaps++;
                sortingSteps.push({
                    array: [...arr],
                    highlight: [j, j + 1],
                    pivot: -1,
                    sorted: [...sortedIndices],
                    comparison: comparisons,
                    swap: swaps,
                    description: `Swapping elements at indices ${j} and ${j + 1} because ${arr[j + 1]} > ${arr[j]}`
                });
                swapped = true;
            }
        }
        
        sortedIndices.push(n - i - 1);
        
        if (!swapped) break;
    }
    
    sortedIndices.push(0);
}

// Selection Sort
function selectionSort(arr) {
    let n = arr.length;
    let sortedIndices = [];
    
    for (let i = 0; i < n - 1; i++) {
        let minIdx = i;
        
        // Highlight current minimum
        sortingSteps.push({
            array: [...arr],
            highlight: [minIdx],
            pivot: -1,
            sorted: [...sortedIndices],
            comparison: comparisons,
            swap: swaps,
            description: `Starting new pass. Current minimum is at index ${minIdx} (${arr[minIdx]})`
        });
        
        for (let j = i + 1; j < n; j++) {
            // Compare step
            sortingSteps.push({
                array: [...arr],
                highlight: [minIdx, j],
                pivot: -1,
                sorted: [...sortedIndices],
                comparison: comparisons + 1,
                swap: swaps,
                description: `Comparing current minimum ${arr[minIdx]} with element at index ${j} (${arr[j]})`
            });
            comparisons++;
            
            if (arr[j] < arr[minIdx]) {
                minIdx = j;
                // New minimum found
                sortingSteps.push({
                    array: [...arr],
                    highlight: [minIdx],
                    pivot: -1,
                    sorted: [...sortedIndices],
                    comparison: comparisons,
                    swap: swaps,
                    description: `New minimum found at index ${minIdx} (${arr[minIdx]})`
                });
            }
        }
        
        if (minIdx !== i) {
            // Swap step
            [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
            swaps++;
            sortingSteps.push({
                array: [...arr],
                highlight: [i, minIdx],
                pivot: -1,
                sorted: [...sortedIndices],
                comparison: comparisons,
                swap: swaps,
                description: `Swapping current element ${arr[i]} with minimum ${arr[minIdx]}`
            });
        }
        
        sortedIndices.push(i);
    }
    
    sortedIndices.push(n - 1);
}

// Insertion Sort
function insertionSort(arr) {
    let n = arr.length;
    let sortedIndices = [0]; // First element is always "sorted"
    
    for (let i = 1; i < n; i++) {
        let key = arr[i];
        let j = i - 1;
        
        // Highlight current element being inserted
        sortingSteps.push({
            array: [...arr],
            highlight: [i],
            pivot: -1,
            sorted: [...sortedIndices],
            comparison: comparisons,
            swap: swaps,
            description: `Inserting element at index ${i} (${arr[i]}) into the sorted portion`
        });
        
        while (j >= 0 && arr[j] > key) {
            // Compare step
            sortingSteps.push({
                array: [...arr],
                highlight: [j, j + 1],
                pivot: -1,
                sorted: [...sortedIndices],
                comparison: comparisons + 1,
                swap: swaps,
                description: `Comparing ${arr[j]} with ${key} (element to insert)`
            });
            comparisons++;
            
            arr[j + 1] = arr[j];
            swaps++;
            sortingSteps.push({
                array: [...arr],
                highlight: [j, j + 1],
                pivot: -1,
                sorted: [...sortedIndices],
                comparison: comparisons,
                swap: swaps,
                description: `Shifting element ${arr[j]} to the right`
            });
            
            j--;
        }
        
        arr[j + 1] = key;
        swaps++;
        sortedIndices.push(i);
    }
}

// Merge Sort
function mergeSort(arr, left, right) {
    if (left < right) {
        const mid = Math.floor((left + right) / 2);
        
        // Visualize division
        sortingSteps.push({
            array: [...arr],
            highlight: Array.from({length: right - left + 1}, (_, i) => left + i),
            pivot: -1,
            sorted: [],
            comparison: comparisons,
            swap: swaps,
            description: `Dividing array from index ${left} to ${right}`
        });
        
        mergeSort(arr, left, mid);
        mergeSort(arr, mid + 1, right);
        merge(arr, left, mid, right);
    }
}

function merge(arr, left, mid, right) {
    let n1 = mid - left + 1;
    let n2 = right - mid;
    
    // Create temp arrays
    let L = new Array(n1);
    let R = new Array(n2);
    
    // Copy data to temp arrays
    for (let i = 0; i < n1; i++) {
        L[i] = arr[left + i];
    }
    for (let j = 0; j < n2; j++) {
        R[j] = arr[mid + 1 + j];
    }
    
    // Merge the temp arrays back into arr
    let i = 0, j = 0, k = left;
    
    while (i < n1 && j < n2) {
        // Compare step
        sortingSteps.push({
            array: [...arr],
            highlight: [left + i, mid + 1 + j],
            pivot: -1,
            sorted: [],
            comparison: comparisons + 1,
            swap: swaps,
            description: `Comparing ${L[i]} and ${R[j]} for merging`
        });
        comparisons++;
        
        if (L[i] <= R[j]) {
            arr[k] = L[i];
            i++;
        } else {
            arr[k] = R[j];
            j++;
        }
        
        swaps++;
        sortingSteps.push({
            array: [...arr],
            highlight: [k],
            pivot: -1,
            sorted: [],
            comparison: comparisons,
            swap: swaps,
            description: `Placing element ${arr[k]} in merged array`
        });
        
        k++;
    }
    
    // Copy remaining elements of L[]
    while (i < n1) {
        arr[k] = L[i];
        swaps++;
        sortingSteps.push({
            array: [...arr],
            highlight: [k],
            pivot: -1,
            sorted: [],
            comparison: comparisons,
            swap: swaps,
            description: `Copying remaining element ${L[i]} from left half`
        });
        i++;
        k++;
    }
    
    // Copy remaining elements of R[]
    while (j < n2) {
        arr[k] = R[j];
        swaps++;
        sortingSteps.push({
            array: [...arr],
            highlight: [k],
            pivot: -1,
            sorted: [],
            comparison: comparisons,
            swap: swaps,
            description: `Copying remaining element ${R[j]} from right half`
        });
        j++;
        k++;
    }
    
    // Visualize merged portion
    sortingSteps.push({
        array: [...arr],
        highlight: Array.from({length: right - left + 1}, (_, i) => left + i),
        pivot: -1,
        sorted: Array.from({length: right - left + 1}, (_, i) => left + i),
        comparison: comparisons,
        swap: swaps,
        description: `Merged array from index ${left} to ${right}`
    });
}

// Quick Sort
function quickSort(arr, low, high) {
    if (low < high) {
        // Visualize current partition
        sortingSteps.push({
            array: [...arr],
            highlight: Array.from({length: high - low + 1}, (_, i) => low + i),
            pivot: high,
            sorted: [],
            comparison: comparisons,
            swap: swaps,
            description: `Partitioning array from index ${low} to ${high} with pivot ${arr[high]}`
        });
        
        const pi = partition(arr, low, high);
        
        // Visualize pivot in correct position
        sortingSteps.push({
            array: [...arr],
            highlight: [],
            pivot: -1,
            sorted: [pi],
            comparison: comparisons,
            swap: swaps,
            description: `Pivot ${arr[pi]} is now in its correct position at index ${pi}`
        });
        
        quickSort(arr, low, pi - 1);
        quickSort(arr, pi + 1, high);
    }
}

function partition(arr, low, high) {
    const pivot = arr[high];
    let i = low - 1;
    
    for (let j = low; j < high; j++) {
        // Compare step
        sortingSteps.push({
            array: [...arr],
            highlight: [j, high],
            pivot: high,
            sorted: [],
            comparison: comparisons + 1,
            swap: swaps,
            description: `Comparing element ${arr[j]} with pivot ${pivot}`
        });
        comparisons++;
        
        if (arr[j] < pivot) {
            i++;
            
            // Swap step
            [arr[i], arr[j]] = [arr[j], arr[i]];
            swaps++;
            sortingSteps.push({
                array: [...arr],
                highlight: [i, j],
                pivot: high,
                sorted: [],
                comparison: comparisons,
                swap: swaps,
                description: `Swapping elements at indices ${i} and ${j}`
            });
        }
    }
    
    // Final swap with pivot
    [arr[i + 1], arr[high]] = [arr[high], arr[i + 1]];
    swaps++;
    sortingSteps.push({
        array: [...arr],
        highlight: [i + 1, high],
        pivot: high,
        sorted: [],
        comparison: comparisons,
        swap: swaps,
        description: `Moving pivot ${pivot} to its correct position at index ${i + 1}`
    });
    
    return i + 1;
}

// Heap Sort
function heapSort(arr) {
    let n = arr.length;
    
    // Build max heap
    for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
        heapify(arr, n, i);
    }
    
    // One by one extract elements
    for (let i = n - 1; i > 0; i--) {
        // Move current root to end
        [arr[0], arr[i]] = [arr[i], arr[0]];
        swaps++;
        sortingSteps.push({
            array: [...arr],
            highlight: [0, i],
            pivot: -1,
            sorted: Array.from({length: n - i}, (_, j) => i + j),
            comparison: comparisons,
            swap: swaps,
            description: `Moving current root ${arr[i]} to sorted position at index ${i}`
        });
        
        // Call max heapify on the reduced heap
        heapify(arr, i, 0);
    }
    
    // Final step - all elements sorted
    sortingSteps.push({
        array: [...arr],
        highlight: [],
        pivot: -1,
        sorted: Array.from({length: n}, (_, i) => i),
        comparison: comparisons,
        swap: swaps,
        description: "Heap sort complete! All elements are now in their correct positions."
    });
}

function heapify(arr, n, i) {
    let largest = i;
    let left = 2 * i + 1;
    let right = 2 * i + 2;
    
    // Compare with left child
    if (left < n) {
        sortingSteps.push({
            array: [...arr],
            highlight: [largest, left],
            pivot: -1,
            sorted: [],
            comparison: comparisons + 1,
            swap: swaps,
            description: `Comparing parent ${arr[largest]} with left child ${arr[left]}`
        });
        comparisons++;
        
        if (arr[left] > arr[largest]) {
            largest = left;
        }
    }
    
    // Compare with right child
    if (right < n) {
        sortingSteps.push({
            array: [...arr],
            highlight: [largest, right],
            pivot: -1,
            sorted: [],
            comparison: comparisons + 1,
            swap: swaps,
            description: `Comparing current largest ${arr[largest]} with right child ${arr[right]}`
        });
        comparisons++;
        
        if (arr[right] > arr[largest]) {
            largest = right;
        }
    }
    
    // If largest is not root
    if (largest != i) {
        [arr[i], arr[largest]] = [arr[largest], arr[i]];
        swaps++;
        sortingSteps.push({
            array: [...arr],
            highlight: [i, largest],
            pivot: -1,
            sorted: [],
            comparison: comparisons,
            swap: swaps,
            description: `Swapping parent ${arr[i]} with child ${arr[largest]} to maintain heap property`
        });
        
        // Recursively heapify the affected sub-tree
        heapify(arr, n, largest);
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', init);