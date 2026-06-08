class Task:
    """
    Represents a job/task in the system.
    Contains characteristics like priority, deadline, execution time, and profit.
    """
    def __init__(self, task_id, name, priority, deadline, duration, profit, start_time=None, end_time=None):
        self.id = task_id
        self.name = name
        self.priority = int(priority)
        self.deadline = int(deadline)
        self.duration = int(duration)
        self.profit = int(profit)
        self.start_time = start_time
        self.end_time = end_time

    def to_dict(self):
        """Converts Task object to a standard Python dictionary."""
        return {
            "id": self.id,
            "name": self.name,
            "priority": self.priority,
            "deadline": self.deadline,
            "duration": self.duration,
            "profit": self.profit,
            "start_time": self.start_time,
            "end_time": self.end_time
        }

    @classmethod
    def from_dict(cls, data):
        """Creates a Task instance from a dictionary."""
        return cls(
            task_id=data.get("id"),
            name=data.get("name"),
            priority=data.get("priority", 1),
            deadline=data.get("deadline", 10),
            duration=data.get("duration", 1),
            profit=data.get("profit", 0),
            start_time=data.get("start_time"),
            end_time=data.get("end_time")
        )

    def validate(self):
        """
        Validates the task parameters.
        Returns a list of error strings if invalid; empty list if valid.
        """
        errors = []
        if not self.id:
            errors.append("Task ID cannot be empty.")
        if not self.name or not isinstance(self.name, str):
            errors.append("Task name must be a non-empty string.")
        if self.priority <= 0:
            errors.append("Priority must be a positive integer.")
        if self.deadline <= 0:
            errors.append("Deadline must be a positive integer.")
        if self.duration <= 0:
            errors.append("Duration (execution time) must be a positive integer.")
        if self.profit < 0:
            errors.append("Profit/importance score must be a non-negative integer.")
        return errors

    def __repr__(self):
        return f"Task(ID={self.id}, Name='{self.name}', Priority={self.priority}, Deadline={self.deadline}, Duration={self.duration}, Profit={self.profit})"