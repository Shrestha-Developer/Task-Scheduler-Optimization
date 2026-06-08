import argparse
import sys
from src.cli import CLIRunner, BLUE, GREEN, YELLOW, RED, RESET, BOLD, CYAN
from src.scheduler import Scheduler

def print_banner():
    """Prints a beautiful ASCII art banner for the scheduler system."""
    banner = f"""
{BOLD}{CYAN}========================================================================
  _____            _      ____       _               _       _           
 |_   _|_ _ ___| | __  / ___|  ___| |__   ___   __| |_   _| | ___ _ __ 
   | |/ _` / __| |/ /  \\___ \\ / __| '_ \\ / _ \\ / _` | | | | |/ _ \\ '__|
   | | (_| \\__ \\   <    ___) | (__| | | |  __/| (_| | |_| | |  __/ |   
   |_|\\__,_|___/_|\\_\\  |____/ \\___|_| |_|\\___| \\__,_|\\__,_|_|\\___|_|   
                     O P T I M I Z A T I O N   S Y S T E M
========================================================================{RESET}
    """
    print(banner)

def interactive_menu(tasks):
    """Runs a recursive interactive console shell if arguments are empty."""
    while True:
        print_banner()
        print(f"Loaded {len(tasks)} tasks successfully.\n")
        print("Choose an option to schedule tasks:")
        print(f"[{GREEN}1{RESET}] Shortest Job First (SJF) - Greedy Wait-time Minimization")
        print(f"[{GREEN}2{RESET}] Priority Heap Scheduling - Custom Max-Heap Priority Queue")
        print(f"[{GREEN}3{RESET}] Greedy Job Sequencing - Classic Profit Optimization")
        print(f"[{GREEN}4{RESET}] Weighted Interval Scheduling - DP Selection")
        print(f"[{GREEN}5{RESET}] Compare All Algorithms (Summary Grid)")
        print(f"[{GREEN}6{RESET}] Export All Schedules to 'outputs/' directory")
        print(f"[{RED}7{RESET}] Exit Scheduler")

        try:
            choice = input(f"\n{BOLD}Enter selection [1-7]: {RESET}").strip()
            if choice == "1":
                results = Scheduler.shortest_job_first(tasks)
                CLIRunner.print_metrics(results, "Shortest Job First")
                CLIRunner.render_ascii_gantt(results["scheduled"], "SJF")
            elif choice == "2":
                results = Scheduler.priority_heap_scheduling(tasks)
                CLIRunner.print_metrics(results, "Priority Heap")
                CLIRunner.render_ascii_gantt(results["scheduled"], "Priority Heap")
            elif choice == "3":
                results = Scheduler.greedy_job_sequencing(tasks)
                CLIRunner.print_metrics(results, "Greedy Job Sequencing")
                CLIRunner.render_ascii_gantt(results["scheduled"], "Greedy Deadlines")
            elif choice == "4":
                results = Scheduler.weighted_interval_scheduling(tasks)
                CLIRunner.print_metrics(results, "DP Weighted Interval")
                CLIRunner.render_ascii_gantt(results["scheduled"], "DP Interval")
            elif choice == "5":
                CLIRunner.compare_all(tasks)
            elif choice == "6":
                sjf = Scheduler.shortest_job_first(tasks)
                pq = Scheduler.priority_heap_scheduling(tasks)
                greedy = Scheduler.greedy_job_sequencing(tasks)
                dp = Scheduler.weighted_interval_scheduling(tasks)

                CLIRunner.export_report_to_csv(sjf, "Shortest Job First", "outputs/sjf_report.csv")
                CLIRunner.export_report_to_csv(pq, "Priority Heap Queue", "outputs/priority_report.csv")
                CLIRunner.export_report_to_csv(greedy, "Greedy Job Sequencing", "outputs/greedy_report.csv")
                CLIRunner.export_report_to_csv(dp, "Weighted Interval (DP)", "outputs/dp_report.csv")
                print(f"\n{GREEN}✔ All reports exported to 'outputs/' directory.{RESET}")
            elif choice == "7":
                print(f"\n{GREEN}Goodbye! Hope this project optimizes your coding interview prep.{RESET}")
                break
            else:
                print(f"\n{RED}Invalid choice. Please enter a number between 1 and 7.{RESET}")
        except Exception as e:
            print(f"\n{RED}An error occurred during execution: {e}{RESET}")

        input(f"\n{YELLOW}Press Enter to continue...{RESET}")

def main():
    parser = argparse.ArgumentParser(description="DSA Course Project: Task Scheduler Optimization System.")
    parser.add_argument("-f", "--file", type=str, default="data/sample_tasks.json",
                        help="Path to tasks JSON file (default: data/sample_tasks.json)")
    parser.add_argument("-a", "--algorithm", type=str, choices=["sjf", "priority", "greedy", "dp", "all"],
                        default=None, help="Directly run an algorithm and print reports")
    parser.add_argument("-o", "--output", type=str, default=None,
                        help="Path to output a CSV report (only if running a single algorithm)")

    args = parser.parse_args()

    try:
        tasks = CLIRunner.load_tasks(args.file)
    except Exception as e:
        print(f"\n{RED}Error loading tasks file: {e}{RESET}")
        print(f"Make sure you run the tool from the project root directory or specify a valid --file.{RESET}")
        sys.exit(1)

    # If an algorithm was passed via command line, execute it directly and exit
    if args.algorithm:
        print_banner()
        if args.algorithm == "sjf":
            results = Scheduler.shortest_job_first(tasks)
            CLIRunner.print_metrics(results, "Shortest Job First")
            CLIRunner.render_ascii_gantt(results["scheduled"], "SJF")
            if args.output:
                CLIRunner.export_report_to_csv(results, "Shortest Job First", args.output)
        elif args.algorithm == "priority":
            results = Scheduler.priority_heap_scheduling(tasks)
            CLIRunner.print_metrics(results, "Priority Heap Queue")
            CLIRunner.render_ascii_gantt(results["scheduled"], "Priority Heap")
            if args.output:
                CLIRunner.export_report_to_csv(results, "Priority Heap Queue", args.output)
        elif args.algorithm == "greedy":
            results = Scheduler.greedy_job_sequencing(tasks)
            CLIRunner.print_metrics(results, "Greedy Job Sequencing")
            CLIRunner.render_ascii_gantt(results["scheduled"], "Greedy Deadlines")
            if args.output:
                CLIRunner.export_report_to_csv(results, "Greedy Job Sequencing", args.output)
        elif args.algorithm == "dp":
            results = Scheduler.weighted_interval_scheduling(tasks)
            CLIRunner.print_metrics(results, "DP Weighted Interval")
            CLIRunner.render_ascii_gantt(results["scheduled"], "DP Interval")
            if args.output:
                CLIRunner.export_report_to_csv(results, "DP Weighted Interval", args.output)
        elif args.algorithm == "all":
            CLIRunner.compare_all(tasks)
    else:
        # Otherwise start the interactive CLI shell
        interactive_menu(tasks)

if __name__ == "__main__":
    main()