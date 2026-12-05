export type Task<T = unknown> = () => Promise<T>;

export class AsyncTaskQueue<T = unknown> {
    private queue: Task<T>[] = [];
    private readonly concurrency: number;
    private activeCount: number = 0;

    constructor(concurrency: number = 1) {
        this.concurrency = concurrency;
    }

    queueTask(task: Task<T>): void {
        this.queue.push(task);
        this.processQueue();
    }

    async processQueue(): Promise<void> {
        while(this.queue.length > 0 && this.activeCount < this.concurrency) {
            const nextTask: Task<T> | undefined = this.queue.shift(); 
            if(!nextTask) return;

            this.activeCount++;
            try {
                const result = await nextTask();
                console.log("Task completed with result:", result);
            } catch (error) {
                console.log("Error executing task", error);
            } finally {
                this.activeCount--;
                this.processQueue();
            }

        }
    }
}

export default AsyncTaskQueue;