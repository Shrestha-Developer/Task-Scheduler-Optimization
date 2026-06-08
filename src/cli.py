import json
import os
import csv
from src.task import Task
from src.scheduler import Scheduler

# ANSI codes for terminal colors
BLUE = "\033[94m"
GREEN = "\033[92m"
YELLOW = "\033[93m"
RED = "\033[91m"
RESET = "\033[0m"
BOLD = "\033[1m"
CYAN = "\033[96m"

class CLIRunner:
    """
    Handles file loading, running selected algorithms, displaying terminal metrics,
    and writing reports for the command line interface.
    """

    @staticmethod
    def load_tasks(filepath):
        """Loads tasks from a JSON file and returns a list of Task objects."""
        if not os.path.exists(filepath):
            raise FileNotFoundError(f"Task file not found at: {filepath}")
        
        with open(filepath, 'r') as file:
            data = json.load(file)
            
        tasks = []
        for item in data:
            task = Task.from_dict(item)
            errors = task.validate()
            if errors:
                print(f"{YELLOW}Warning: Task {task.id} has validation errors: {', '.join(errors)}. Skipping.{RESET}")
                continue
            tasks.append(task)
        return tasks

    @staticmethod
    def render_ascii_gantt(scheduled_tasks, algorithm_name):
        """
        Renders a clean ASCII horizontal Gantt chart in the console
        to visualize the execution timeline of tasks.
        """
        if not scheduled_tasks:
            print("No tasks scheduled.")
            return

        # Filter out tasks that weren't assigned start/end times
        valid_tasks = [t for t in scheduled_tasks if t.start_time is not None and t.end_time is not None]
        if not valid_tasks:
            print("No tasks have valid scheduled times to render.")
            return

        # Find maximum time scale
        max_time = max(t.end_time for t in valid_tasks)
        print(f"\n{BOLD}{CYAN}=== Execution Timeline (Gantt Chart) - {algorithm_name} ===={RESET}")
        
        # Print timeline scale
        scale_str = "Time: "
        for t in range(max_time + 1):
            scale_str += f"{t:<4}"
        print(scale_str)
        print("-" * len(scale_str))

        # Render each task line
        for task in valid_tasks:
            line = f"{task.id:<5} | "
            for t in range(max_time):
                if task.start_time <= t < task.end_time:
                    # Mark if completed on time or completed past deadline
                    if task.end_time > task.deadline:
                        line += f"{RED}X{RESET}==="
                    else:
                        line += f"{GREEN}#{RESET}==="
                else:
                    line += "    "
            # Annotate with details
            status = f"({RED}Missed Deadline: {task.deadline}{RESET})" if task.end_time > task.deadline else f"({GREEN}Met Deadline{RESET})"
            line += f"  {task.name} [Slot: {task.start_time}-{task.end_time}] {status}"
            print(line)
        print(f"{GREEN}#{RESET} = Met Deadline  |  {RED}X{RESET} = Missed Deadline")

    @staticmethod
    def print_metrics(results, name):
        """Prints formatted metrics report for a single algorithm execution."""
        print(f"\n{BOLD}{BLUE}==================================================")
        print(f"       {name} Performance Report")
        print(f"=================================================={RESET}")
        
        completed_on_time = results["completed_on_time"]
        missed = results["missed"]
        total = len(results["scheduled"])
        
        cpu_utilization = 0.0
        if results["scheduled"]:
            max_end = max(t.end_time for t in results["scheduled"] if t.end_time is not None)
            total_active = sum(t.duration for t in completed_on_time)
            cpu_utilization = round((total_active / max_end) * 100, 2) if max_end > 0 else 0.0

        print(f"- Total Tasks Processed    : {total}")
        print(f"- Completed On-Time        : {GREEN}{len(completed_on_time)}{RESET}")
        print(f"- Missed Deadlines         : {RED if len(missed) > 0 else GREEN}{len(missed)}{RESET}")
        print(f"- Total Profit Earned      : {GREEN}${results['total_profit']}{RESET}")
        print(f"- Average Waiting Time     : {YELLOW}{results['average_waiting_time']} slots{RESET}")
        print(f"- Active CPU Utilization   : {CYAN}{cpu_utilization}%{RESET}")
        
        if missed:
            print(f"\n{RED}Missed Tasks:{RESET}")
            for t in missed:
                print(f"  - [{t.id}] {t.name} (Deadline: {t.deadline}, End Time: {t.end_time})")

    @staticmethod
    def compare_all(tasks):
        """Runs all algorithms side-by-side and displays a comparison matrix in the console."""
        print(f"\n{BOLD}{CYAN}=== ALGORITHM METRICS COMPARISON =================={RESET}")
        
        # Execute each algorithm
        sjf_res = Scheduler.shortest_job_first(tasks)
        priority_res = Scheduler.priority_heap_scheduling(tasks)
        greedy_res = Scheduler.greedy_job_sequencing(tasks)
        dp_res = Scheduler.weighted_interval_scheduling(tasks)
        
        headers = ["Metric", "Shortest Job First (SJF)", "Priority Heap (PQ)", "Greedy Job Seq", "DP Weighted Interval"]
        metrics = [
            ("Total Profit", f"${sjf_res['total_profit']}", f"${priority_res['total_profit']}", f"${greedy_res['total_profit']}", f"${dp_res['total_profit']}"),
            ("Completed On-Time", len(sjf_res['completed_on_time']), len(priority_res['completed_on_time']), len(greedy_res['completed_on_time']), len(dp_res['completed_on_time'])),
            ("Missed Deadlines", len(sjf_res['missed']), len(priority_res['missed']), len(greedy_res['missed']), len(dp_res['missed'])),
            ("Avg Waiting Time", f"{sjf_res['average_waiting_time']} slots", f"{priority_res['average_waiting_time']} slots", f"{greedy_res['average_waiting_time']} slots", f"{dp_res['average_waiting_time']} slots"),
        ]

        # Calculate col widths
        col_widths = [18, 24, 20, 18, 22]
        
        # Print header
        header_row = "".join(f"{h:<{w}}" for h, w in zip(headers, col_widths))
        print(f"{BOLD}{header_row}{RESET}")
        print("-" * sum(col_widths))
        
        # Print metrics
        for row in metrics:
            row_str = f"{row[0]:<{col_widths[0]}}"
            for val, width in zip(row[1:], col_widths[1:]):
                row_str += f"{str(val):<{width}}"
            print(row_str)
        print("-" * sum(col_widths))
        print(f"{BOLD}Note:{RESET} Greedy Job Seq assumes duration=1 unit per slot. DP Weighted Interval operates on fixed start/end intervals.")

    @staticmethod
    def export_report_to_csv(results, algorithm_name, filename):
        """Exports the scheduling timeline and results to a CSV file."""
        dir_name = os.path.dirname(filename)
        if dir_name:
            os.makedirs(dir_name, exist_ok=True)
        with open(filename, mode='w', newline='') as file:
            writer = csv.writer(file)
            writer.writerow(["Algorithm", algorithm_name])
            writer.writerow([])
            writer.writerow(["Task ID", "Name", "Priority", "Deadline", "Duration", "Profit", "Start Time", "End Time", "Status"])
            
            for task in results["scheduled"]:
                status = "Met Deadline" if task.end_time <= task.deadline else "Missed Deadline"
                writer.writerow([
                    task.id, task.name, task.priority, task.deadline, task.duration,
                    task.profit, task.start_time, task.end_time, status
                ])
                
            writer.writerow([])
            writer.writerow(["Summary Metric", "Value"])
            writer.writerow(["Total Profit Earned", results["total_profit"]])
            writer.writerow(["Average Waiting Time", results["average_waiting_time"]])
            writer.writerow(["Tasks Completed On-Time", len(results["completed_on_time"])])
            writer.writerow(["Tasks Missed Deadline", len(results["missed"])])
            
        print(f"\n{GREEN}Success: Detailed schedule report exported to {filename}{RESET}")