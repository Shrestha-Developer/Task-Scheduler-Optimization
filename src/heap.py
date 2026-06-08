class MaxHeap:
    """
    A custom binary Max-Heap implementation.
    Useful for priority queue operations where standard library modules are avoided
    to demonstrate custom data structures.
    """
    def __init__(self, key=None):
        """
        Initialize the heap.
        :param key: A function that extracts a comparison key from each element (e.g., lambda x: x.priority).
                    If None, elements are compared directly.
        """
        self.heap = []
        self.key = key if key else lambda x: x

    def _get_parent_idx(self, idx):
        return (idx - 1) // 2

    def _get_left_child_idx(self, idx):
        return 2 * idx + 1

    def _get_right_child_idx(self, idx):
        return 2 * idx + 2

    def _swap(self, i, j):
        self.heap[i], self.heap[j] = self.heap[j], self.heap[i]

    def _get_val(self, idx):
        return self.key(self.heap[idx])

    def is_empty(self):
        return len(self.heap) == 0

    def size(self):
        return len(self.heap)

    def peek(self):
        """Returns the maximum element without removing it."""
        if self.is_empty():
            return None
        return self.heap[0]

    def insert(self, item):
        """Inserts a new element into the heap and restores heap properties."""
        self.heap.append(item)
        self._heapify_up(len(self.heap) - 1)

    def extract_max(self):
        """Removes and returns the maximum element from the heap."""
        if self.is_empty():
            return None
        if len(self.heap) == 1:
            return self.heap.pop()

        max_val = self.heap[0]
        # Move the last element to the root
        self.heap[0] = self.heap.pop()
        self._heapify_down(0)
        return max_val

    def _heapify_up(self, idx):
        """Bubbles up the element at idx to its correct position."""
        while idx > 0:
            parent_idx = self._get_parent_idx(idx)
            if self._get_val(idx) > self._get_val(parent_idx):
                self._swap(idx, parent_idx)
                idx = parent_idx
            else:
                break

    def _heapify_down(self, idx):
        """Bubbles down the element at idx to its correct position."""
        size = len(self.heap)
        while True:
            left_idx = self._get_left_child_idx(idx)
            right_idx = self._get_right_child_idx(idx)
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

    def build_heap(self, array):
        """Constructs a heap from an unsorted list in O(N) time."""
        self.heap = list(array)
        for i in range(len(self.heap) // 2 - 1, -1, -1):
            self._heapify_down(i)