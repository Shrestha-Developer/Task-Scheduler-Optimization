# ⚡ Task Scheduler Optimization System

![Build Status](https://img.shields.io/badge/build-passing-brightgreen.svg)
![Python Version](https://img.shields.io/badge/python-3.8%2B-blue.svg)
![Frontend Stack](https://img.shields.io/badge/frontend-HTML5%20%2F%20CSS3%20%2F%20JS%20(ES6)-orange.svg)
![Zero Dependencies](https://img.shields.io/badge/dependencies-zero-lightgrey.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

A production-grade, interactive **Task Scheduler Optimization System** designed to demonstrate advanced Data Structures & Algorithms (DSA) and Operating System scheduling principles. 

This project implements a dual-interface approach:
1. 📟 **Terminal-Based Control Cockpit**: A zero-dependency Python command-line utility implementing custom data structures and scheduling algorithms from scratch, displaying colorized CLI reports and ASCII Gantt charts.
2. 💻 **Glassmorphic Web Dashboard**: A dynamic visual web control board featuring HSL dark-mode aesthetics, responsive SVG timelines, interactive real-time playhead simulations, and comparative performance graphs.

---

## 🗺️ System Architecture

```mermaid
graph TD
    A[data/sample_tasks.json Workloads] --> B(src/cli.py Backend CLI)
    A --> C(dashboard/index.html Web Dashboard)
    
    subgraph Python Backend [Python Core]
        B --> D[src/scheduler.py Scheduler Engine]
        D --> SJF[Shortest Job First]
        D --> PQ[Priority Heap Queue]
        D --> GS[Greedy Job Sequencing]
        D --> WIS[Weighted Interval Scheduling]
        PQ -.-> |prioritization| Heap[src/heap.py Custom Max-Heap]
        
        SJF --> Out[Terminal ASCII Gantt Timeline + CSV Export]
        PQ --> Out
        GS --> Out
        WIS --> Out
    end

    subgraph Web Frontend [Vanilla JS & CSS3]
        C --> JS[dashboard/app.js Dashboard Control]
        JS --> JS_SJF[SJF Engine]
        JS --> JS_PQ[Priority Heap Engine]
        JS --> JS_GS[Greedy Deadlines Engine]
        JS --> JS_WIS[Weighted Interval Engine]
        JS_PQ -.-> |bubble-up/down| JS_Heap[Custom JS Max-Heap]
        
        JS --> GANTT[Dynamic SVG Gantt Timeline]
        JS --> SIM[Live Step-by-Step Playhead Simulator]
        JS --> CHART[Chart.js Benchmark Metrics Graphs]
    end
```

---

## 🚀 Key Features

* **Custom Max-Heap Data Structure**: Written from scratch in both Python ([heap.py](file:///c:/Users/PC/OneDrive/Desktop/DSA-Task%20Scheduler%20Optimization/src/heap.py)) and JavaScript ([app.js](file:///c:/Users/PC/OneDrive/Desktop/DSA-Task%20Scheduler%20Optimization/dashboard/app.js)) to manage Priority Queues in $O(\log N)$ insert/extract operations, strictly demonstrating bubble-up/down tree invariant logic.
* **Step-by-Step Sim Playhead**: A media-controller style simulator in the web UI allowing users to Play, Pause, Speed up/down, or single-step through the task timeline with live system console log outputs.
* **Colorized Terminal ASCII Gantt Charts**: Terminal representations of schedule slots with color indicators showing met deadlines (Green `#`) and missed deadlines (Red `X`).
* **KPI Metrics Board**: Instant analytics calculating Total Profit, Success Rate, Average Waiting Time (latency), and active CPU Utilization.
* **Static Web Hosting Ready**: Client-side execution permits zero-configuration hosting on **GitHub Pages** for portfolio display.
* **CSV Reporting Engine**: Built-in utility to export full metrics and task timelines directly into the `outputs/` folder.

---

## 🧮 Algorithmic Complexity Reference

The system implements four distinct computational paradigms to evaluate scheduler performance:

| Algorithm | Computational Paradigm | Core Data Structure | Time Complexity | Space Complexity | Best Suited For |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Shortest Job First (SJF)** | Greedy (Duration sorting) | Sorted Dynamic Array | $O(N \log N)$ | $O(N)$ | Minimizing average task waiting latency |
| **Priority Queue (Heap)** | Urgency-Driven | Custom Binary Max-Heap | $O(N \log N)$ | $O(N)$ | Real-time critical importance routing |
| **Greedy Job Sequencing** | Greedy (Profit slot allocation) | Slot State Vector | $O(N^2)$ | $O(D_{max})$ | Disjoint, unit-time deadline slot booking |
| **Weighted Interval Scheduling**| Dynamic Programming | DP Array + Binary Search | $O(N \log N)$ | $O(N)$ | Arbitrary overlapping time-slots & profits |

---

## 📂 Repository Directory Tree

```
Task-Scheduler-Optimization-System/
│
├── data/
│   └── sample_tasks.json          # Pre-configured workload JSON benchmarks
│
├── src/
│   ├── __init__.py                # Package initializer
│   ├── task.py                    # Task validation schemes & models
│   ├── heap.py                    # Custom binary Max-Heap structure
│   ├── scheduler.py               # Algorithmic engine (SJF, Heap PQ, Greedy, DP)
│   └── cli.py                     # Console formatting & ASCII Gantt chart renderer
│
├── dashboard/
│   ├── index.html                 # Glassmorphic web control cockpit
│   ├── styles.css                 # HSL dark-mode variables, layout, animations
│   └── app.js                     # Algorithmic engine & SVG timeline generator in JS
│
├── outputs/
│   └── (csv schedules)            # CSV sheets generated by CLI/Dashboard
│
├── docs/
│   └── explanation.md             # Theoretical textbook guides & proof equations
│
├── main.py                        # Python execution entry point with argument flags
├── requirements.txt               # Dependency checklist (Zero third-party requirements)
├── .gitignore                     # Git tracking exclusions
└── README.md                      # Product landing page & setup documentation
```

---

## ⚙️ Installation & Usage

### 🐍 Running the Python CLI Backend
Ensure you have Python 3.8+ installed. No virtual environments or packages are required.

1. **Check Commands & Help Flags**:
   ```bash
   python main.py --help
   ```

2. **Launch Interactive CLI Shell**:
   ```bash
   python main.py
   ```
   *This loads an interactive terminal menu prompting choices for algorithms, comparisons, ASCII timelines, and reports.*

3. **Direct Benchmarking Command**:
   ```bash
   python main.py --algorithm all --file data/sample_tasks.json
   ```

4. **Output Report Directly to CSV**:
   ```bash
   python main.py --algorithm priority --file data/sample_tasks.json --output outputs/priority_run_report.csv
   ```

### 🕸️ Running the Glassmorphic Web Dashboard
The dashboard runs completely on the client side without needing external servers.

1. Navigate to the `dashboard/` directory.
2. Open `index.html` directly in any modern web browser.
3. *Optional*: Serve the dashboard locally via Python:
   ```bash
   python -m http.server 127.0.0.1:5500
   ```
   Navigate to `http://127.0.0.1:5500/dashboard/index.html#section-simulation`.

---

## 📊 Workload JSON Schema

To write custom task workloads for the simulator or CLI, format your files as a JSON array matching the parameters below:

```json
[
  {
    "id": "T1",
    "name": "Database Backup",
    "priority": 8,
    "deadline": 5,
    "duration": 2,
    "profit": 200,
    "start_time": 0
  }
]
```

### Parameter Schema
* `id` *(String)*: Unique identifier.
* `name` *(String)*: Name of process.
* `priority` *(Integer 1-10)*: Importance metric for Max-Heap prioritization.
* `deadline` *(Integer)*: Maximum time tick by which execution must finish.
* `duration` *(Integer)*: Execution clock ticks.
* `profit` *(Integer)*: Reward value for meeting the deadline on-time.
* `start_time` *(Integer, Optional)*: Explicit release/start time (required for Weighted Interval DP).

---

## 🧠 Under-The-Hood Technical Highlights

<details>
<summary><b>1. Custom Binary Max-Heap (Python snippet)</b></summary>

```python
def _heapify_down(self, idx):
    size = len(self.heap)
    while True:
        left_idx = 2 * idx + 1
        right_idx = 2 * idx + 2
        largest = idx

        if left_idx < size and self._get_val(left_idx) > self._get_val(largest):
            largest = left_idx

        if right_idx < size and self._get_val(right_idx) > self._get_val(largest):
            largest = right_idx

        if largest != idx:
            self._swap(idx, largest)
            idx = largest
        else:
            break
```
</details>

<details>
<summary><b>2. Dynamic Programming Weighted Interval Scheduling (Python snippet)</b></summary>

```python
# DP Recurrence logic
for i in range(1, n):
    profit_include = intervals[i].profit
    if p[i] != -1:
        profit_include += dp[p[i]]
    
    profit_exclude = dp[i-1]
    dp[i] = max(profit_include, profit_exclude)
```
</details>

---

## 🎓 Learning Takeaways

* **Greedy vs. Dynamic Programming**: Demonstrates how Greedy algorithms (SJF) make localized optimal choices while Dynamic Programming (Weighted Interval) coordinates global optimal states by resolving overlapping subproblems.
* **Algorithmic Bounds**: Compares linear lookup costs against logarithmic search heaps ($O(N)$ vs $O(\log N)$).
* **Full-Stack Separation**: Highlights clean architecture separating models (`task.py`), data controllers (`heap.py`, `scheduler.py`), terminal layout interfaces (`cli.py`), and HTML representation templates.
* **Advanced UI Design**: Utilizes custom CSS grid patterns, backdrop-filters, animations, and dynamically generated SVG shapes to translate complex algorithmic logic into a clean, modern GUI.

---

## Author 👩‍💻

 **Shrestha Mukherjee**

## 📄 License
This project is licensed under the MIT License - see the LICENSE details.

---