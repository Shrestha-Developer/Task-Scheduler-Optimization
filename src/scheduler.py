from src.heap import MaxHeap
from src.task import Task
import bisect

class Scheduler:
    """
    Implements various scheduling algorithms:
    - Shortest Job First (SJF)
    - Priority-Based Scheduling (using custom MaxHeap)
    - Greedy Job Sequencing with Deadlines (max profit, duration = 1 slot)
    - Weighted Interval Scheduling (Dynamic Programming, arbitrary start/end intervals)
    """

    @staticmethod
    def shortest_job_first(tasks):
        """
        Greedy scheduling to minimize average waiting time.
        Sorts tasks by duration (execution time) ascending.
        Schedules tasks sequentially starting from time 0.
        """
        # Create a copy to avoid mutating input list
        sorted_tasks = [Task.from_dict(t.to_dict()) for t in tasks]
        # Primary key: duration (ascending), Secondary key: deadline (ascending)
        sorted_tasks.sort(key=lambda t: (t.duration, t.deadline))

        current_time = 0
        scheduled_tasks = []
        missed_tasks = []

        for task in sorted_tasks:
            task.start_time = current_time
            task.end_time = current_time + task.duration
            current_time = task.end_time

            # Check if task finished past its deadline
            if task.end_time > task.deadline:
                missed_tasks.append(task)
            else:
                scheduled_tasks.append(task)

        return {
            "scheduled": scheduled_tasks + missed_tasks,  # Return all in scheduled order
            "completed_on_time": scheduled_tasks,
            "missed": missed_tasks,
            "total_profit": sum(t.profit for t in scheduled_tasks),
            "average_waiting_time": Scheduler._calculate_avg_waiting_time(scheduled_tasks + missed_tasks)
        }

    @staticmethod
    def priority_heap_scheduling(tasks):
        """
        Priority Queue-based scheduling.
        Inserts all tasks into a custom Max-Heap prioritized by priority level.
        Extracts tasks one by one and schedules them sequentially.
        """
        heap = MaxHeap(key=lambda t: t.priority)
        for t in tasks:
            # Create a copy
            heap.insert(Task.from_dict(t.to_dict()))

        current_time = 0
        scheduled_tasks = []
        missed_tasks = []

        while not heap.is_empty():
            task = heap.extract_max()
            task.start_time = current_time
            task.end_time = current_time + task.duration
            current_time = task.end_time

            if task.end_time > task.deadline:
                missed_tasks.append(task)
            else:
                scheduled_tasks.append(task)

        return {
            "scheduled": scheduled_tasks + missed_tasks,
            "completed_on_time": scheduled_tasks,
            "missed": missed_tasks,
            "total_profit": sum(t.profit for t in scheduled_tasks),
            "average_waiting_time": Scheduler._calculate_avg_waiting_time(scheduled_tasks + missed_tasks)
        }

    @staticmethod
    def greedy_job_sequencing(tasks):
        """
        Classic Greedy Job Sequencing with Deadlines.
        Assumes each job takes 1 unit of time (duration = 1 slot) to maximize profit.
        Sorts tasks descending by profit, slots tasks in latest possible free slot before deadline.
        """
        copied_tasks = [Task.from_dict(t.to_dict()) for t in tasks]
        # Sort by profit (descending)
        copied_tasks.sort(key=lambda t: t.profit, reverse=True)

        if not copied_tasks:
            return {"scheduled": [], "completed_on_time": [], "missed": [], "total_profit": 0, "average_waiting_time": 0}

        max_deadline = max(t.deadline for t in copied_tasks)
        
        # Slots array: slots[i] holds the task scheduled in time slot [i, i+1]
        slots = [None] * max_deadline
        scheduled_tasks = []
        missed_tasks = []

        for task in copied_tasks:
            # Force duration to 1 for classic job sequencing slots
            task.duration = 1
            # Try to schedule in the latest slot before deadline
            scheduled = False
            for slot in range(min(max_deadline, task.deadline) - 1, -1, -1):
                if slots[slot] is None:
                    task.start_time = slot
                    task.end_time = slot + 1
                    slots[slot] = task
                    scheduled = True
                    break
            
            if scheduled:
                scheduled_tasks.append(task)
            else:
                missed_tasks.append(task)

        # Sort scheduled tasks chronologically by start time
        scheduled_tasks.sort(key=lambda t: t.start_time)

        return {
            "scheduled": scheduled_tasks,
            "completed_on_time": scheduled_tasks,
            "missed": missed_tasks,
            "total_profit": sum(t.profit for t in scheduled_tasks),
            "average_waiting_time": Scheduler._calculate_avg_waiting_time(scheduled_tasks)
        }

    @staticmethod
    def weighted_interval_scheduling(tasks):
        """
        Dynamic Programming - Weighted Interval Scheduling.
        Assumes tasks have fixed start_time and end_time (representing specific intervals).
        Finds the maximum profit subset of non-overlapping tasks.
        
        Complexity: O(N log N) due to sorting and binary search.
        """
        # Filter out tasks that don't have valid interval parameters (fallbacks provided)
        intervals = []
        for t in tasks:
            task_copy = Task.from_dict(t.to_dict())
            if task_copy.start_time is None:
                # Fallback: start at deadline - duration, end at deadline
                task_copy.start_time = max(0, task_copy.deadline - task_copy.duration)
                task_copy.end_time = task_copy.deadline
            else:
                task_copy.end_time = task_copy.start_time + task_copy.duration
            intervals.append(task_copy)

        # Sort tasks by finish time (end_time)
        intervals.sort(key=lambda t: t.end_time)
        n = len(intervals)
        if n == 0:
            return {"scheduled": [], "completed_on_time": [], "missed": [], "total_profit": 0, "average_waiting_time": 0}

        # DP array to store max profit for tasks 0..i
        dp = [0] * n
        dp[0] = intervals[0].profit

        # p[i] stores the index of the latest non-overlapping task before task i
        # We can find this efficiently using binary search
        p = [-1] * n
        finish_times = [t.end_time for t in intervals]

        for i in range(1, n):
            # Find the latest task j < i whose end_time <= start_time of i
            target = intervals[i].start_time
            # bisect_right returns index where target would fit.
            # We want end_time <= target.
            idx = bisect.bisect_right(finish_times, target) - 1
            if idx >= 0 and idx < i:
                p[i] = idx

        # Fill DP table
        for i in range(1, n):
            profit_include = intervals[i].profit
            if p[i] != -1:
                profit_include += dp[p[i]]
            
            profit_exclude = dp[i-1]
            
            dp[i] = max(profit_include, profit_exclude)

        # Reconstruct the optimal set of tasks (Backtracking)
        scheduled_tasks = []
        i = n - 1
        while i >= 0:
            if i == 0:
                scheduled_tasks.append(intervals[0])
                break
            
            profit_include = intervals[i].profit
            if p[i] != -1:
                profit_include += dp[p[i]]
                
            if profit_include >= dp[i-1]:
                # Task i is included in optimal solution
                scheduled_tasks.append(intervals[i])
                i = p[i]  # Move to the latest non-overlapping task
            else:
                i -= 1

        # Scheduled tasks were collected backwards, reverse them
        scheduled_tasks.reverse()
        
        # Any task in input that is not in scheduled_tasks is considered "missed"
        scheduled_ids = {t.id for t in scheduled_tasks}
        missed_tasks = [t for t in intervals if t.id not in scheduled_ids]

        return {
            "scheduled": scheduled_tasks,
            "completed_on_time": scheduled_tasks,
            "missed": missed_tasks,
            "total_profit": dp[n-1],
            "average_waiting_time": Scheduler._calculate_avg_waiting_time(scheduled_tasks)
        }

    @staticmethod
    def _calculate_avg_waiting_time(scheduled_tasks):
        """Helper to compute average wait time: wait_time = start_time - arrival_time (assumed 0)."""
        if not scheduled_tasks:
            return 0.0
        total_wait = sum(t.start_time for t in scheduled_tasks if t.start_time is not None)
        return round(total_wait / len(scheduled_tasks), 2)