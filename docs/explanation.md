# Task Scheduler Optimization System: Theoretical Reference Guide

This reference guide provides a thorough explanation of the data structures, algorithms, and real-world system designs modeled in this project. It is structured to help you understand the concepts academically and explain them in interviews.

---

## 1. Project Explanation

### What is a Task Scheduler Optimization System?
A **Task Scheduler Optimization System** is a software coordinator that decides the order, timing, and resource allocation for executing a set of tasks.
- **Simple Explanation**: Imagine you have 10 homework assignments due at different times, taking different amounts of hours, and carrying different grade weights. A Task Scheduler is a calendar assistant that analyzes these parameters and outputs a step-by-step schedule to ensure you get the maximum total grade while completing the most important work before it's too late.
- **Technical Explanation**: A Task Scheduler is a scheduler engine that accepts an input stream of non-preemptive workloads characterized by tuple attributes $T = \{id, priority, deadline, duration, profit\}$ and maps them to a linear timeline $S: T \rightarrow \mathbb{N}$ (start times) to optimize multi-objective cost functions, such as minimizing average waiting latency, maximizing total profit, or maximizing CPU resource utilization.

### What Problem Does It Solve?
Without an optimized scheduler, resources suffer from:
1. **Idle Time / Inefficiency**: The processor or worker sits waiting because blocking tasks are sequenced poorly.
2. **Resource Starvation**: High-importance tasks are blocked indefinitely by minor tasks.
3. **Missed Deadlines**: Tasks expire before finishing, resulting in lost profits or system crashes.
4. **Sub-optimal Throughput**: Low count of operations completed per unit time.

### Real-world Analogies & Industry Applications
- **Operating Systems (OS)**: CPU schedulers (like Linux's Completely Fair Scheduler or Windows thread dispatchers) use priorities and execution bursts (similar to SJF and Heap PQ) to manage multitasking without lag.
- **Cloud Computing (AWS/GCP)**: Schedulers allocate container workloads to virtual machines to minimize server costs while guaranteeing Service Level Agreements (SLAs) for deadlines.
- **Project Management (Jira/Asana)**: Backlog ticket scheduling uses weighted algorithms to determine sprint goals.
- **Ride-sharing Systems (Uber/Lyft)**: Assigning drivers to riders represents bipartite matching and interval scheduling.

---

## 2. Core Data Structures & Big-O Analysis

Our scheduler implements four algorithms, each utilizing specific data structures to achieve optimal time complexities.

| Algorithm | Core Data Structure | Time Complexity | Space Complexity | Best Suited For |
| :--- | :--- | :--- | :--- | :--- |
| **Shortest Job First (SJF)** | Sorted Dynamic Array | $O(N \log N)$ | $O(N)$ | Minimizing average waiting times |
| **Priority Queue (Heap)** | Custom Binary Max-Heap | $O(N \log N)$ | $O(N)$ | Real-time critical urgency sorting |
| **Greedy Job Sequencing** | Hash Map / Slot Array | $O(N^2)$ | $O(D_{max})$ | Disjoint, unit-time deadline slot booking |
| **Weighted Interval Scheduling**| DP Array + Binary Search | $O(N \log N)$ | $O(N)$ | Overlapping intervals with varying values |

---

## 3. Algorithm Deep-Dives

### A. Shortest Job First (SJF)
SJF is a greedy strategy. It sorts all tasks by their execution duration ascending. 
- **Proof of Optimality**: By placing shorter tasks first, we reduce the amount of time subsequent tasks spend waiting in the queue. 
- Let waiting times be $W_i$. If we schedule Task 1 (duration $d_1$) and then Task 2 (duration $d_2$):
  $$W_1 = 0, \quad W_2 = d_1$$
  $$\text{Average Wait} = \frac{d_1}{2}$$
  Sorting by $d_i$ ascending mathematically minimizes the sum of waiting times $\sum W_i$.

### B. Priority Queue (Heap) Scheduling
Instead of sorting the entire array, we insert elements into a binary tree called a **Max-Heap**.
- **Heap Invariant**: For every node $i$ other than the root, the priority value of the parent is greater than or equal to the priority value of node $i$:
  $$A[\text{parent}(i)] \ge A[i]$$
- **Extraction**: When we retrieve a task, we extract the root element ($O(1)$) and swap it with the last element of the heap array. We then perform a `heapify_down` (bubble down) operation ($O(\log N)$) to maintain the invariant.
- **Insertion**: Inserting a task places it at the end of the array, followed by a `heapify_up` (bubble up) operation ($O(\log N)$).

```
          [ Priority 10 ]   <-- Root (Max Priority)
             /       \
       [ Priority 8 ] [ Priority 7 ]
         /      \
   [ Priority 5 ] [ Priority 4 ]
```

### C. Greedy Job Sequencing with Deadlines
This algorithm aims to maximize total profit when each task takes exactly 1 time slot and must be completed by its deadline.
1. Sort all tasks in descending order of profit.
2. Initialize an empty timeline array of size equal to the maximum deadline.
3. For each task, check if there is an empty slot in the timeline starting from its deadline slot down to slot 0.
4. Assign the task to the latest available slot. If no slot is free, the task cannot be scheduled on time and is skipped.
- **Why latest?** Booking the task as late as possible reserves earlier time slots for tasks with stricter, earlier deadlines.

### D. Dynamic Programming: Weighted Interval Scheduling
This addresses tasks that have fixed start and end intervals. Since tasks overlap, we cannot use a simple greedy rule. Instead, we use Dynamic Programming.
1. Sort tasks by end times $f_1 \le f_2 \le \dots \le f_n$.
2. Compute $p(i)$ for each task: the index of the latest task $j < i$ that does not overlap with $i$. We search this using **Binary Search** in $O(\log N)$ time.
3. Define $DP[i]$ as the maximum profit achievable using a subset of tasks $\{1, \dots, i\}$.
4. Recurrence relation:
   $$DP[i] = \max(DP[i-1], \text{profit}(i) + DP[p(i)])$$
5. After calculating all values, we backtrack from $DP[n-1]$ to find the exact scheduled tasks.

```
Task 1: [====] (Profit: 200)
Task 2:    [======] (Profit: 250)   <-- Overlaps Task 1
Task 3:       [===] (Profit: 300)   <-- Overlaps Task 2, NOT Task 1
DP Decisions:
DP[1] = 200
DP[2] = max(DP[1], 250) = 250
DP[3] = max(DP[2], profit(3) + DP[p(3)]) = max(250, 300 + DP[1]) = max(250, 500) = 500
Selected Subset: Task 1 and Task 3
```

---

## 4. Key Performance Indicators (KPIs) Explained

The metrics generated by the dashboard tell a comprehensive story about queue performance:
1. **Total Profit**: The sum of profits of all tasks completed before or at their deadline:
   $$\text{Profit} = \sum_{t \in \text{Completed}} \text{profit}(t)$$
2. **Success Rate**: The percentage of tasks that were completed on time:
   $$\text{Success Rate} = \frac{\text{Completed on-time}}{\text{Total tasks}} \times 100\%$$
3. **Average Waiting Time**: The average time a task waits in the queue before execution begins:
   $$\text{Avg Wait Time} = \frac{\sum \text{start\_time}(t)}{\text{Total scheduled tasks}}$$
4. **CPU Utilization**: The percentage of active timeline ticks spent executing completed tasks:
   $$\text{CPU Utilization} = \frac{\sum_{t \in \text{Completed}} \text{duration}(t)}{\max(\text{end\_times})} \times 100\%$$