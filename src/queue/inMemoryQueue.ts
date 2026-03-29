const queue: any[] = [];

export const pushToQueue = (data: any) => {
  console.log(`📥 Queue PUSH | size before: ${queue.length}`);
  queue.push(data);
  console.log(`📥 Queue size after: ${queue.length}`);
};

export const consumeQueue = () => {
  const item = queue.shift();

  if (item) {
    console.log(`📤 Queue POP | remaining: ${queue.length}`);
  }

  return item;
};