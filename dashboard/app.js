/**
 * Task Scheduler Optimization System - Web Dashboard Controller
 * Implements JS equivalents of scheduling algorithms, manages page state,
 * triggers SVG timeline updates, runs simulations, and updates comparison charts.
 */

// Custom JS Max Heap to match Python implementation
class MaxHeap {
    constructor(keyFn) {
        this.heap = [];
        this.keyFn = keyFn || ((x) => x);
    }

    getParentIdx(idx) { return Math.floor((idx - 1) / 2); }
    getLeftChildIdx(idx) { return 2 * idx + 1; }
    getRightChildIdx(idx) { return 2 * idx + 2; }
    
    swap(i, j) {
        const temp = this.heap[i];
        this.heap[i] = this.heap[j];
        this.heap[j] = temp;
    }

    getVal(idx) {
        return this.keyFn(this.heap[idx]);
    }

    isEmpty() { return this.heap.length === 0; }
    size() { return this.heap.length; }

    insert(item) {
        this.heap.push(item);
        this.heapifyUp(this.heap.length - 1);
    }

    extractMax() {
        if (this.isEmpty()) return null;
        if (this.heap.length === 1) return this.heap.pop();

        const max = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.heapifyDown(0);
        return max;
    }

    heapifyUp(idx) {
        while (idx > 0) {
            const pIdx = this.getParentIdx(idx);
            if (this.getVal(idx) > this.getVal(pIdx)) {
                this.swap(idx, pIdx);
                idx = pIdx;
            } else {
                break;
            }
        }
    }

    heapifyDown(idx) {
        const size = this.heap.length;
        while (true) {
            const left = this.getLeftChildIdx(idx);
            const right = this.getRightChildIdx(idx);
            let largest = idx;

            if (left < size && this.getVal(left) > this.getVal(largest)) {
                largest = left;
            }
            if (right < size && this.getVal(right) > this.getVal(largest)) {
                largest = right;
            }

            if (largest !== idx) {
                this.swap(idx, largest);
                idx = largest;
            } else {
                break;
            }
        }
    }
}

// Master Task List
let tasks = [
    { id: "T1", name: "Database Backup", priority: 8, deadline: 5, duration: 2, profit: 250, start_time: 0 },
    { id: "T2", name: "UI Feature Build", priority: 5, deadline: 8, duration: 3, profit: 180, start_time: 2 },
    { id: "T3", name: "Hotfix Deployment", priority: 10, deadline: 3, duration: 1, profit: 500, start_time: 1 },
    { id: "T4", name: "API Documentation", priority: 3, deadline: 10, duration: 2, profit: 90, start_time: 4 },
    { id: "T5", name: "Compliance Audit", priority: 7, deadline: 6, duration: 2, profit: 300, start_time: 3 },
    { id: "T6", name: "Marketing Campaign", priority: 4, deadline: 4, duration: 2, profit: 150, start_time: 0 },
    { id: "T7", name: "Analytics Pipeline", priority: 6, deadline: 7, duration: 3, profit: 210, start_time: 5 }
];

// Preset Collections
const presets = {
    standard: [
        { id: "T1", name: "Database Backup", priority: 8, deadline: 5, duration: 2, profit: 250, start_time: 0 },
        { id: "T2", name: "UI Feature Build", priority: 5, deadline: 8, duration: 3, profit: 180, start_time: 2 },
        { id: "T3", name: "Hotfix Deployment", priority: 10, deadline: 3, duration: 1, profit: 500, start_time: 1 },
        { id: "T4", name: "API Documentation", priority: 3, deadline: 10, duration: 2, profit: 90, start_time: 4 },
        { id: "T5", name: "Compliance Audit", priority: 7, deadline: 6, duration: 2, profit: 300, start_time: 3 },
        { id: "T6", name: "Marketing Campaign", priority: 4, deadline: 4, duration: 2, profit: 150, start_time: 0 },
        { id: "T7", name: "Analytics Pipeline", priority: 6, deadline: 7, duration: 3, profit: 210, start_time: 5 }
    ],
    bottleneck: [
        { id: "T1", name: "DB Replication", priority: 9, deadline: 3, duration: 2, profit: 350, start_time: 0 },
        { id: "T2", name: "SSL Renewal", priority: 10, deadline: 2, duration: 2, profit: 450, start_time: 0 },
        { id: "T3", name: "Core Upgrade", priority: 8, deadline: 4, duration: 3, profit: 500, start_time: 1 },
        { id: "T4", name: "Logger Setup", priority: 4, deadline: 5, duration: 1, profit: 100, start_time: 2 },
        { id: "T5", name: "Refactor API", priority: 6, deadline: 4, duration: 2, profit: 200, start_time: 1 }
    ],
    highprofit: [
        { id: "T1", name: "Billing Engine", priority: 7, deadline: 4, duration: 1, profit: 600, start_time: 0 },
        { id: "T2", name: "OAuth Patch", priority: 8, deadline: 3, duration: 1, profit: 550, start_time: 1 },
        { id: "T3", name: "UX Survey Run", priority: 2, deadline: 10, duration: 4, profit: 50, start_time: 2 },
        { id: "T4", name: "GDPR Scrubbing", priority: 9, deadline: 5, duration: 1, profit: 700, start_time: 3 },
        { id: "T5", name: "Cloud Migration", priority: 6, deadline: 6, duration: 2, profit: 800, start_time: 0 }
    ],
    intervals: [
        { id: "T1", name: "Task Alpha", priority: 5, deadline: 4, duration: 4, profit: 200, start_time: 0 },
        { id: "T2", name: "Task Beta", priority: 6, deadline: 5, duration: 3, profit: 250, start_time: 2 },
        { id: "T3", name: "Task Gamma", priority: 8, deadline: 6, duration: 2, profit: 300, start_time: 4 },
        { id: "T4", name: "Task Delta", priority: 4, deadline: 9, duration: 4, profit: 180, start_time: 5 },
        { id: "T5", name: "Task Epsilon", priority: 7, deadline: 10, duration: 3, profit: 220, start_time: 7 }
    ]
};

// State Variables
let currentAlgorithm = 'sjf';
let benchmarkChart = null;

// Simulation State
let simTimer = null;
let simCurrentTime = 0;
let simMaxTime = 15;
let simIsPlaying = false;
let simScheduledOrder = [];

// JS Scheduling Algorithms
const Algorithms = {
    sjf(taskList) {
        // Deep copy
        const copied = taskList.map(t => ({...t, start_time: null, end_time: null}));
        // Sort by duration ascending, secondary: deadline ascending
        copied.sort((a, b) => (a.duration - b.duration) || (a.deadline - b.deadline));

        let current_time = 0;
        const scheduled = [];
        const missed = [];

        copied.forEach(task => {
            task.start_time = current_time;
            task.end_time = current_time + task.duration;
            current_time = task.end_time;

            if (task.end_time > task.deadline) {
                missed.push(task);
            } else {
                scheduled.push(task);
            }
        });

        const allTasks = [...scheduled, ...missed];
        return {
            scheduled: allTasks,
            completed_on_time: scheduled,
            missed: missed,
            total_profit: scheduled.reduce((sum, t) => sum + t.profit, 0),
            average_waiting_time: this._calculateWaitTime(allTasks)
        };
    },

    priority(taskList) {
        const heap = new MaxHeap(t => t.priority);
        taskList.forEach(t => heap.insert({...t, start_time: null, end_time: null}));

        let current_time = 0;
        const scheduled = [];
        const missed = [];

        while (!heap.isEmpty()) {
            const task = heap.extractMax();
            task.start_time = current_time;
            task.end_time = current_time + task.duration;
            current_time = task.end_time;

            if (task.end_time > task.deadline) {
                missed.push(task);
            } else {
                scheduled.push(task);
            }
        }

        const allTasks = [...scheduled, ...missed];
        return {
            scheduled: allTasks,
            completed_on_time: scheduled,
            missed: missed,
            total_profit: scheduled.reduce((sum, t) => sum + t.profit, 0),
            average_waiting_time: this._calculateWaitTime(allTasks)
        };
    },

    greedy(taskList) {
        const copied = taskList.map(t => ({...t, start_time: null, end_time: null, duration: 1}));
        // Sort by profit descending
        copied.sort((a, b) => b.profit - a.profit);

        if (copied.length === 0) {
            return { scheduled: [], completed_on_time: [], missed: [], total_profit: 0, average_waiting_time: 0 };
        }

        const max_deadline = Math.max(...copied.map(t => t.deadline));
        const slots = Array(max_deadline).fill(null);
        const scheduled = [];
        const missed = [];

        copied.forEach(task => {
            let scheduledFlag = false;
            const limit = Math.min(max_deadline, task.deadline) - 1;
            for (let s = limit; s >= 0; s--) {
                if (slots[s] === null) {
                    task.start_time = s;
                    task.end_time = s + 1;
                    slots[s] = task;
                    scheduledFlag = true;
                    break;
                }
            }
            if (scheduledFlag) {
                scheduled.push(task);
            } else {
                missed.push(task);
            }
        });

        scheduled.sort((a, b) => a.start_time - b.start_time);

        return {
            scheduled: scheduled,
            completed_on_time: scheduled,
            missed: missed,
            total_profit: scheduled.reduce((sum, t) => sum + t.profit, 0),
            average_waiting_time: this._calculateWaitTime(scheduled)
        };
    },

    dp(taskList) {
        // Prepare intervals: if start_time is missing, fallback: ends at deadline
        const intervals = taskList.map(t => {
            const copy = {...t};
            if (copy.start_time === undefined || copy.start_time === null) {
                copy.start_time = Math.max(0, copy.deadline - copy.duration);
                copy.end_time = copy.deadline;
            } else {
                copy.end_time = copy.start_time + copy.duration;
            }
            return copy;
        });

        // Sort by end time
        intervals.sort((a, b) => a.end_time - b.end_time);
        const n = intervals.length;
        if (n === 0) {
            return { scheduled: [], completed_on_time: [], missed: [], total_profit: 0, average_waiting_time: 0 };
        }

        const dp = Array(n).fill(0);
        dp[0] = intervals[0].profit;

        // p[i] holds the index of the latest non-overlapping interval before interval i
        const p = Array(n).fill(-1);
        for (let i = 1; i < n; i++) {
            // Binary search to find latest j < i whose end_time <= start_time of i
            let low = 0, high = i - 1;
            let ans = -1;
            while (low <= high) {
                const mid = Math.floor((low + high) / 2);
                if (intervals[mid].end_time <= intervals[i].start_time) {
                    ans = mid;
                    low = mid + 1;
                } else {
                    high = mid - 1;
                }
            }
            p[i] = ans;
        }

        // Fill DP table
        for (let i = 1; i < n; i++) {
            let profitInclude = intervals[i].profit;
            if (p[i] !== -1) {
                profitInclude += dp[p[i]];
            }
            const profitExclude = dp[i - 1];
            dp[i] = Math.max(profitInclude, profitExclude);
        }

        // Backtrack
        const scheduled = [];
        let i = n - 1;
        while (i >= 0) {
            if (i === 0) {
                scheduled.push(intervals[0]);
                break;
            }
            let profitInclude = intervals[i].profit;
            if (p[i] !== -1) {
                profitInclude += dp[p[i]];
            }

            if (profitInclude >= dp[i - 1]) {
                scheduled.push(intervals[i]);
                i = p[i];
            } else {
                i--;
            }
        }

        scheduled.reverse();
        const scheduledIds = new Set(scheduled.map(t => t.id));
        const missed = intervals.filter(t => !scheduledIds.has(t.id));

        return {
            scheduled: scheduled,
            completed_on_time: scheduled,
            missed: missed,
            total_profit: dp[n - 1],
            average_waiting_time: this._calculateWaitTime(scheduled)
        };
    },

    _calculateWaitTime(scheduledList) {
        if (scheduledList.length === 0) return 0;
        const valid = scheduledList.filter(t => t.start_time !== null);
        if (valid.length === 0) return 0;
        const total = valid.reduce((sum, t) => sum + t.start_time, 0);
        return parseFloat((total / valid.length).toFixed(2));
    }
};

// UI Rendering Functions
function renderTaskList() {
    const tbody = document.getElementById('task-list-body');
    tbody.innerHTML = '';
    
    tasks.forEach(task => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong class="text-accent">${task.id}</strong></td>
            <td>${task.name}</td>
            <td><span class="badge">${task.priority}</span></td>
            <td>${task.deadline}</td>
            <td>${task.duration} slots</td>
            <td>$${task.profit}</td>
            <td>${task.start_time !== null && task.start_time !== undefined ? task.start_time : '-'}</td>
            <td>
                <button class="btn-delete" onclick="deleteTask('${task.id}')" title="Remove task"><i class="ri-delete-bin-6-line"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });

    document.getElementById('task-count').textContent = `${tasks.length} Tasks`;
}

function renderGanttChart(scheduledTasks) {
    const svg = document.getElementById('gantt-svg');
    svg.innerHTML = '';
    
    if (scheduledTasks.length === 0) {
        svg.innerHTML = `<text x="50%" y="50%" text-anchor="middle" fill="#9ca3af" font-size="14">No tasks in schedule timeline.</text>`;
        return;
    }

    const validTasks = scheduledTasks.filter(t => t.start_time !== null && t.end_time !== null);
    if (validTasks.length === 0) {
        svg.innerHTML = `<text x="50%" y="50%" text-anchor="middle" fill="#9ca3af" font-size="14">Timeline scheduling is not yet resolved.</text>`;
        return;
    }

    const maxTime = Math.max(...validTasks.map(t => t.end_time), 10);
    const width = svg.clientWidth || 800;
    
    const labelWidth = 80;
    const chartWidth = width - labelWidth - 40;
    const slotWidth = chartWidth / maxTime;
    const rowHeight = 35;
    const topMargin = 40;

    // Set SVG Height dynamically
    svg.setAttribute('height', (validTasks.length * rowHeight) + topMargin + 30);

    // Draw Grid Vertical Lines & Timestamps
    for (let t = 0; t <= maxTime; t++) {
        const x = labelWidth + (t * slotWidth);
        
        // Vertical dashed lines
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', x);
        line.setAttribute('y1', 25);
        line.setAttribute('x2', x);
        line.setAttribute('y2', (validTasks.length * rowHeight) + topMargin);
        line.setAttribute('stroke', 'rgba(255, 255, 255, 0.06)');
        line.setAttribute('stroke-dasharray', '4 4');
        svg.appendChild(line);

        // Time labels
        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', x);
        text.setAttribute('y', 18);
        text.setAttribute('fill', '#9ca3af');
        text.setAttribute('font-size', '10');
        text.setAttribute('font-family', 'var(--font-mono)');
        text.setAttribute('text-anchor', 'middle');
        text.textContent = t;
        svg.appendChild(text);
    }

    // Draw Task Rows
    validTasks.forEach((task, idx) => {
        const y = topMargin + (idx * rowHeight);
        
        // Task ID Label
        const label = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        label.setAttribute('x', 15);
        label.setAttribute('y', y + 18);
        label.setAttribute('fill', '#f3f4f6');
        label.setAttribute('font-size', '12');
        label.setAttribute('font-weight', '700');
        label.textContent = task.id;
        svg.appendChild(label);

        // Task Bar
        const barX = labelWidth + (task.start_time * slotWidth);
        const barW = task.duration * slotWidth;
        const barH = 20;

        const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        rect.setAttribute('x', barX);
        rect.setAttribute('y', y + 4);
        rect.setAttribute('width', barW);
        rect.setAttribute('height', barH);
        rect.setAttribute('rx', '4');

        // Color coding: green for met deadline, red for missed
        const isMet = task.end_time <= task.deadline;
        if (isMet) {
            rect.setAttribute('fill', 'url(#greenGradient)');
            rect.setAttribute('stroke', '#059669');
        } else {
            rect.setAttribute('fill', 'url(#redGradient)');
            rect.setAttribute('stroke', '#dc2626');
        }
        rect.setAttribute('stroke-width', '1');
        
        // Add animated entrance
        const animate = document.createElementNS('http://www.w3.org/2000/svg', 'animate');
        animate.setAttribute('attributeName', 'width');
        animate.setAttribute('from', '0');
        animate.setAttribute('to', barW);
        animate.setAttribute('dur', '0.4s');
        animate.setAttribute('fill', 'freeze');
        rect.appendChild(animate);

        svg.appendChild(rect);

        // Task Name overlay inside/beside the bar
        const nameText = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        nameText.setAttribute('x', barX + 8);
        nameText.setAttribute('y', y + 17);
        nameText.setAttribute('fill', '#ffffff');
        nameText.setAttribute('font-size', '10');
        nameText.setAttribute('font-weight', '600');
        nameText.setAttribute('clip-path', 'url(#barClip)');
        nameText.textContent = `${task.name} (dl:${task.deadline})`;
        
        // If bar is too short, print text next to it
        if (barW < 75) {
            nameText.setAttribute('x', barX + barW + 8);
            nameText.setAttribute('fill', isMet ? '#34d399' : '#f87171');
        }
        
        svg.appendChild(nameText);
    });

    // Append Gradients definitions
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    defs.innerHTML = `
        <linearGradient id="greenGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#059669" />
            <stop offset="100%" stop-color="#10b981" />
        </linearGradient>
        <linearGradient id="redGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#b91c1c" />
            <stop offset="100%" stop-color="#ef4444" />
        </linearGradient>
    `;
    svg.appendChild(defs);
}

function updateKPIs(results) {
    // Profit KPI
    document.getElementById('kpi-profit').textContent = `$${results.total_profit}`;
    
    // Success rate KPI
    const total = results.scheduled.length;
    const completed = results.completed_on_time.length;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    document.getElementById('kpi-success-rate').textContent = `${rate}%`;
    document.getElementById('kpi-completed-ratio').textContent = `${completed} / ${total} Tasks on-time`;
    
    // Average waiting time KPI
    document.getElementById('kpi-wait-time').textContent = `${results.average_waiting_time} slots`;
    
    // CPU Utilization
    let cpu = 0;
    if (total > 0) {
        const maxEnd = Math.max(...results.scheduled.map(t => t.end_time || 0));
        const activeTime = results.completed_on_time.reduce((sum, t) => sum + t.duration, 0);
        cpu = maxEnd > 0 ? Math.round((activeTime / maxEnd) * 100) : 0;
    }
    document.getElementById('kpi-cpu').textContent = `${cpu}%`;
}

// Runs scheduling logic on current tasks and redraws dashboard
function recalculateAndRender() {
    let results;
    if (currentAlgorithm === 'sjf') {
        results = Algorithms.sjf(tasks);
    } else if (currentAlgorithm === 'priority') {
        results = Algorithms.priority(tasks);
    } else if (currentAlgorithm === 'greedy') {
        results = Algorithms.greedy(tasks);
    } else if (currentAlgorithm === 'dp') {
        results = Algorithms.dp(tasks);
    }

    renderTaskList();
    renderGanttChart(results.scheduled);
    updateKPIs(results);
    updateBenchmarkTable();
    updateComparisonChart();
}

// Global scope delete helper
window.deleteTask = function(taskId) {
    tasks = tasks.filter(t => t.id !== taskId);
    recalculateAndRender();
    addLog('system', `Task ${taskId} removed from queue.`);
};

// Preset loading handlers
function loadPreset(presetName) {
    if (presets[presetName]) {
        tasks = JSON.parse(JSON.stringify(presets[presetName]));
        
        // Dynamic field toggling for DP intervals
        const intervalFields = document.querySelector('.interval-fields');
        if (presetName === 'intervals') {
            currentAlgorithm = 'dp';
            // highlight active tab
            document.querySelectorAll('.tab-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.algo === 'dp');
            });
            updateAlgoDescription('dp');
        }

        recalculateAndRender();
        addLog('system', `Loaded '${presetName}' configuration. Reset timeline simulation state.`);
        resetSimulation();
    }
}

// Log display
function addLog(type, text) {
    const logOutput = document.getElementById('log-output');
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    
    const entry = document.createElement('div');
    entry.className = `log-entry ${type}`;
    entry.innerHTML = `<span class="log-time">[${time}]</span> ${text}`;
    
    logOutput.appendChild(entry);
    logOutput.scrollTop = logOutput.scrollHeight;
}

// Simulation Logic
function resetSimulation() {
    if (simTimer) {
        clearInterval(simTimer);
        simTimer = null;
    }
    simIsPlaying = false;
    document.getElementById('sim-play').innerHTML = '<i class="ri-play-fill"></i>';
    
    simCurrentTime = 0;
    document.getElementById('sim-current-time').textContent = '0';
    document.getElementById('sim-playhead').style.left = '0%';
    
    // Resolve scheduled list based on active algorithm
    let results;
    if (currentAlgorithm === 'sjf') results = Algorithms.sjf(tasks);
    else if (currentAlgorithm === 'priority') results = Algorithms.priority(tasks);
    else if (currentAlgorithm === 'greedy') results = Algorithms.greedy(tasks);
    else if (currentAlgorithm === 'dp') results = Algorithms.dp(tasks);

    simScheduledOrder = results.scheduled;
    simMaxTime = simScheduledOrder.length > 0 ? Math.max(...simScheduledOrder.map(t => t.end_time || 0), 10) : 10;
    
    buildSimulationTimeline();
}

function buildSimulationTimeline() {
    const ticksContainer = document.getElementById('sim-ticks');
    ticksContainer.innerHTML = '';
    for (let t = 0; t <= simMaxTime; t++) {
        const tick = document.createElement('div');
        tick.className = 'sim-tick';
        tick.textContent = t;
        ticksContainer.appendChild(tick);
    }

    const channels = document.getElementById('sim-channels');
    channels.innerHTML = '';

    simScheduledOrder.forEach(task => {
        const row = document.createElement('div');
        row.className = 'sim-row';
        
        row.innerHTML = `
            <div class="sim-row-label">${task.id} (${task.name})</div>
            <div class="sim-row-track" id="track-${task.id}"></div>
        `;
        channels.appendChild(row);
        
        // Draw segment inside track
        const track = row.querySelector('.sim-row-track');
        const flexBefore = task.start_time;
        const flexDuration = task.duration;
        const flexAfter = simMaxTime - task.end_time;

        const spaceBefore = document.createElement('div');
        spaceBefore.style.flex = flexBefore;
        track.appendChild(spaceBefore);

        const block = document.createElement('div');
        block.className = `sim-block ${task.end_time <= task.deadline ? 'met' : 'missed'}`;
        block.style.flex = flexDuration;
        block.textContent = task.id;
        block.id = `block-${task.id}`;
        track.appendChild(block);

        const spaceAfter = document.createElement('div');
        spaceAfter.style.flex = flexAfter;
        track.appendChild(spaceAfter);
    });
}

function stepForward() {
    if (simCurrentTime >= simMaxTime) {
        clearInterval(simTimer);
        simIsPlaying = false;
        document.getElementById('sim-play').innerHTML = '<i class="ri-play-fill"></i>';
        addLog('system', 'Simulation completed execution pipeline.');
        return;
    }

    simCurrentTime++;
    document.getElementById('sim-current-time').textContent = simCurrentTime;
    
    // Position playhead (flex ratio representation)
    const percentage = (simCurrentTime / simMaxTime) * 100;
    document.getElementById('sim-playhead').style.left = `${percentage}%`;

    // Highlight active tasks at this time step
    simScheduledOrder.forEach(task => {
        const block = document.getElementById(`block-${task.id}`);
        if (!block) return;
        
        if (simCurrentTime > task.start_time && simCurrentTime <= task.end_time) {
            block.classList.add('active');
            
            // Log once when task starts
            if (simCurrentTime === task.start_time + 1) {
                addLog('run', `Task <strong>${task.id} (${task.name})</strong> starts executing at slot ${task.start_time}. Priority: ${task.priority}.`);
            }
        } else {
            block.classList.remove('active');
        }

        // Log completion report exactly at completion slot
        if (simCurrentTime === task.end_time) {
            const met = task.end_time <= task.deadline;
            if (met) {
                addLog('run', `✔ Task <strong>${task.id}</strong> finished at slot ${task.end_time}. Met deadline ${task.deadline}. Profit +$${task.profit} recorded!`);
            } else {
                addLog('fail', `✘ Task <strong>${task.id}</strong> finished at slot ${task.end_time}. Missed deadline ${task.deadline}! Importance score lost.`);
            }
        }
    });
}

function stepBackward() {
    if (simCurrentTime <= 0) return;
    simCurrentTime--;
    document.getElementById('sim-current-time').textContent = simCurrentTime;
    
    const percentage = (simCurrentTime / simMaxTime) * 100;
    document.getElementById('sim-playhead').style.left = `${percentage}%`;

    // Adjust active classes
    simScheduledOrder.forEach(task => {
        const block = document.getElementById(`block-${task.id}`);
        if (!block) return;
        
        if (simCurrentTime > task.start_time && simCurrentTime <= task.end_time) {
            block.classList.add('active');
        } else {
            block.classList.remove('active');
        }
    });
}

function playSimulation() {
    if (simIsPlaying) {
        clearInterval(simTimer);
        simIsPlaying = false;
        document.getElementById('sim-play').innerHTML = '<i class="ri-play-fill"></i>';
        addLog('system', 'Simulation paused.');
    } else {
        simIsPlaying = true;
        document.getElementById('sim-play').innerHTML = '<i class="ri-pause-fill"></i>';
        addLog('system', 'Simulation running...');
        
        const speed = parseInt(document.getElementById('sim-speed').value);
        simTimer = setInterval(stepForward, speed);
    }
}

// Benchmarking comparison structures
function updateBenchmarkTable() {
    const tbody = document.getElementById('benchmark-table-body');
    tbody.innerHTML = '';

    const algos = [
        { key: 'sjf', name: 'Shortest Job First', optimal: 'Minimizing queue waiting delay' },
        { key: 'priority', name: 'Priority Heap (PQ)', optimal: 'Critical real-time prioritization' },
        { key: 'greedy', name: 'Greedy Job Sequencing', optimal: 'Single-slot deadline profits' },
        { key: 'dp', name: 'Weighted Interval (DP)', optimal: 'Complex overlapping duration scheduling' }
    ];

    algos.forEach(algo => {
        let res;
        if (algo.key === 'sjf') res = Algorithms.sjf(tasks);
        else if (algo.key === 'priority') res = Algorithms.priority(tasks);
        else if (algo.key === 'greedy') res = Algorithms.greedy(tasks);
        else if (algo.key === 'dp') res = Algorithms.dp(tasks);

        const total = res.scheduled.length + res.missed.length;
        const met = res.completed_on_time.length;
        const missed = res.missed.length;
        const maxEnd = Math.max(...res.scheduled.map(t => t.end_time || 0), 1);
        const activeTime = res.completed_on_time.reduce((sum, t) => sum + t.duration, 0);
        const cpu = maxEnd > 0 ? Math.round((activeTime / maxEnd) * 100) : 0;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${algo.name}</strong></td>
            <td><span class="text-success">$${res.total_profit}</span></td>
            <td>${met}</td>
            <td><span class="${missed > 0 ? 'text-danger' : 'text-success'}">${missed}</span></td>
            <td>${res.average_waiting_time} slots</td>
            <td>${cpu}%</td>
            <td><small class="text-muted">${algo.optimal}</small></td>
        `;
        tbody.appendChild(tr);
    });
}

function updateComparisonChart() {
    const sjf = Algorithms.sjf(tasks);
    const priority = Algorithms.priority(tasks);
    const greedy = Algorithms.greedy(tasks);
    const dp = Algorithms.dp(tasks);

    const profits = [sjf.total_profit, priority.total_profit, greedy.total_profit, dp.total_profit];
    const waitTimes = [sjf.average_waiting_time, priority.average_waiting_time, greedy.average_waiting_time, dp.average_waiting_time];

    if (typeof Chart === 'undefined') {
        const wrapper = document.getElementById('comparison-chart').parentElement;
        wrapper.innerHTML = `
            <div style="color: var(--text-muted); text-align: center; padding: 40px 20px; width: 100%;">
                <i class="ri-wifi-off-line" style="font-size: 32px; color: var(--warning-light); display: block; margin-bottom: 8px;"></i>
                <p style="font-weight: 600; font-size: 13px; color: var(--text-main);">Comparison Chart Offline</p>
                <p style="font-size: 11px; margin-top: 4px; line-height: 1.4;">Chart.js CDN resources could not be loaded. Please connect to the internet to render comparison graphs.</p>
            </div>
        `;
        return;
    }

    const ctx = document.getElementById('comparison-chart').getContext('2d');
    
    if (benchmarkChart) {
        benchmarkChart.destroy();
    }

    benchmarkChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Shortest Job First', 'Priority Heap', 'Greedy Deadlines', 'DP Weighted Interval'],
            datasets: [
                {
                    label: 'Total Profit ($)',
                    data: profits,
                    backgroundColor: 'rgba(139, 92, 246, 0.7)',
                    borderColor: 'rgba(139, 92, 246, 1)',
                    borderWidth: 1.5,
                    yAxisID: 'y'
                },
                {
                    label: 'Avg Waiting Time (slots)',
                    data: waitTimes,
                    backgroundColor: 'rgba(251, 191, 36, 0.7)',
                    borderColor: 'rgba(251, 191, 36, 1)',
                    borderWidth: 1.5,
                    yAxisID: 'y1'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#9ca3af', font: { family: 'var(--font-sans)', weight: '500' } }
                }
            },
            scales: {
                x: {
                    ticks: { color: '#9ca3af' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' }
                },
                y: {
                    type: 'linear',
                    display: true,
                    position: 'left',
                    ticks: { color: '#9ca3af' },
                    grid: { color: 'rgba(255, 255, 255, 0.05)' },
                    title: { display: true, text: 'Profit ($)', color: '#34d399' }
                },
                y1: {
                    type: 'linear',
                    display: true,
                    position: 'right',
                    ticks: { color: '#9ca3af' },
                    grid: { drawOnChartArea: false }, // only want grid lines for main y-axis
                    title: { display: true, text: 'Waiting Time (slots)', color: '#fbbf24' }
                }
            }
        }
    });
}

function updateAlgoDescription(algo) {
    const nameEl = document.getElementById('algo-name');
    const detailsEl = document.getElementById('algo-details');
    const complexityEl = document.getElementById('algo-complexity');
    const dsEl = document.getElementById('algo-datastructure');

    if (algo === 'sjf') {
        nameEl.textContent = 'Shortest Job First (SJF)';
        detailsEl.textContent = 'Minimizes waiting time by sorting tasks by duration ascending. Greedy strategy, highly optimal for batch processing queues.';
        complexityEl.innerHTML = 'Complexity: <strong>O(N log N)</strong>';
        dsEl.innerHTML = 'Data Structure: <strong>Sorted Array</strong>';
    } else if (algo === 'priority') {
        nameEl.textContent = 'Priority Queue Scheduling (Heap)';
        detailsEl.textContent = 'Schedules tasks based on priority levels (1-10) using a custom Binary Max-Heap. Ensures high-urgency operations execute first.';
        complexityEl.innerHTML = 'Complexity: <strong>O(N log N)</strong>';
        dsEl.innerHTML = 'Data Structure: <strong>Max Binary Heap</strong>';
    } else if (algo === 'greedy') {
        nameEl.textContent = 'Greedy Job Sequencing with Deadlines';
        detailsEl.textContent = 'Classic sequencing optimization. Sorts tasks descending by profit and books them in the latest possible time slots before deadlines. Assumes 1 unit duration.';
        complexityEl.innerHTML = 'Complexity: <strong>O(N² / N log N)</strong>';
        dsEl.innerHTML = 'Data Structure: <strong>Slot Vector / Disjoint Set</strong>';
    } else if (algo === 'dp') {
        nameEl.textContent = 'Weighted Interval Scheduling (DP)';
        detailsEl.textContent = 'Solves optimal subset selection for overlapping tasks with fixed start and end intervals. Employs binary search to find non-overlapping indices and dynamic programming to maximize profits.';
        complexityEl.innerHTML = 'Complexity: <strong>O(N log N)</strong>';
        dsEl.innerHTML = 'Data Structure: <strong>Memoization Array</strong>';
    }
}

// Event Listeners initialization
document.addEventListener('DOMContentLoaded', () => {
    // Recalculate initially
    recalculateAndRender();
    resetSimulation();

    // Form Task Submission
    document.getElementById('add-task-form').addEventListener('submit', (e) => {
        e.preventDefault();
        
        const id = document.getElementById('task-id').value.trim();
        const name = document.getElementById('task-name').value.trim();
        const priority = parseInt(document.getElementById('task-priority').value);
        const deadline = parseInt(document.getElementById('task-deadline').value);
        const duration = parseInt(document.getElementById('task-duration').value);
        const profit = parseInt(document.getElementById('task-profit').value);
        const startVal = document.getElementById('task-start').value;
        const start = startVal !== "" ? parseInt(startVal) : null;

        // Validation checks
        if (tasks.some(t => t.id === id)) {
            alert(`Task ID ${id} already exists!`);
            return;
        }

        const newTask = {
            id,
            name,
            priority,
            deadline,
            duration,
            profit,
            start_time: start
        };

        tasks.push(newTask);
        recalculateAndRender();
        addLog('system', `Added task <strong>${id} (${name})</strong>. Recalculated timeline.`);
        resetSimulation();
        
        // Reset form
        document.getElementById('add-task-form').reset();
        document.getElementById('task-id').value = 'T' + (tasks.length + 1);
        document.getElementById('task-name').value = '';
    });

    // Handle initial suggestion ID
    document.getElementById('task-id').value = 'T' + (tasks.length + 1);

    // Tab algorithm switching
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            
            currentAlgorithm = e.target.dataset.algo;
            updateAlgoDescription(currentAlgorithm);
            
            recalculateAndRender();
            addLog('system', `Switched active algorithm to <strong>${currentAlgorithm.toUpperCase()}</strong>. Synchronized simulation parameters.`);
            resetSimulation();
        });
    });

    // Preset dropdown clicks
    document.querySelectorAll('#presets-list a').forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const preset = e.target.closest('a').dataset.preset;
            loadPreset(preset);
        });
    });

    // Simulator Buttons
    document.getElementById('sim-play').addEventListener('click', playSimulation);
    document.getElementById('sim-reset').addEventListener('click', () => {
        resetSimulation();
        addLog('system', 'Simulation timeline playhead reset to time slot 0.');
    });
    document.getElementById('sim-next').addEventListener('click', () => {
        if (simIsPlaying) {
            clearInterval(simTimer);
            simIsPlaying = false;
            document.getElementById('sim-play').innerHTML = '<i class="ri-play-fill"></i>';
        }
        stepForward();
    });
    document.getElementById('sim-prev').addEventListener('click', () => {
        if (simIsPlaying) {
            clearInterval(simTimer);
            simIsPlaying = false;
            document.getElementById('sim-play').innerHTML = '<i class="ri-play-fill"></i>';
        }
        stepBackward();
    });

    // Update speed change live
    document.getElementById('sim-speed').addEventListener('change', () => {
        if (simIsPlaying) {
            clearInterval(simTimer);
            const speed = parseInt(document.getElementById('sim-speed').value);
            simTimer = setInterval(stepForward, speed);
            addLog('system', `Playback speed adjusted to ${speed}ms per slot.`);
        }
    });

    // CSV Export
    document.getElementById('btn-export-csv').addEventListener('click', () => {
        let results;
        if (currentAlgorithm === 'sjf') results = Algorithms.sjf(tasks);
        else if (currentAlgorithm === 'priority') results = Algorithms.priority(tasks);
        else if (currentAlgorithm === 'greedy') results = Algorithms.greedy(tasks);
        else if (currentAlgorithm === 'dp') results = Algorithms.dp(tasks);

        let csvContent = "data:text/csv;charset=utf-8,";
        csvContent += "Algorithm," + currentAlgorithm.toUpperCase() + "\n\n";
        csvContent += "Task ID,Name,Priority,Deadline,Duration,Profit,Start Time,End Time,Status\n";

        results.scheduled.forEach(task => {
            const status = task.end_time <= task.deadline ? "Met Deadline" : "Missed Deadline";
            csvContent += `${task.id},${task.name},${task.priority},${task.deadline},${task.duration},${task.profit},${task.start_time},${task.end_time},${status}\n`;
        });

        results.missed.forEach(task => {
            csvContent += `${task.id},${task.name},${task.priority},${task.deadline},${task.duration},${task.profit},${task.start_time || '-'},${task.end_time || '-'},Missed\n`;
        });

        csvContent += `\nSummary Metric,Value\n`;
        csvContent += `Total Profit,${results.total_profit}\n`;
        csvContent += `Average Waiting Time,${results.average_waiting_time}\n`;
        csvContent += `Success Rate %,${results.scheduled.length > 0 ? Math.round((results.completed_on_time.length / results.scheduled.length) * 100) : 0}\n`;

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${currentAlgorithm}_schedule_report.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        addLog('system', `Downloaded schedule report csv file: ${currentAlgorithm}_schedule_report.csv`);
    });
});