import Task, { TASK_STATUSES } from '../models/Task.js';
import { HttpError } from '../middleware/error.js';

const PRIORITY_RANK = { high: 3, medium: 2, low: 1 };

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * GET /api/tasks
 */
export async function getTasks(req, res, next) {
  try {
    const { search, status, priority, tag, sort } = req.query;
    const filter = { owner: req.user._id };

    if (search && typeof search === 'string') {
      filter.title = { $regex: escapeRegex(search.trim()), $options: 'i' };
    }
    if (status) {
      filter.status = status;
    }
    if (priority) {
      filter.priority = priority;
    }
    if (tag && typeof tag === 'string') {
      filter.tag = tag.trim();
    }

    let sortOption = { order: 1, createdAt: -1 };
    if (sort === 'dueDate') {
      sortOption = { dueDate: 1, createdAt: -1 };
    } else if (sort === 'createdAt') {
      sortOption = { createdAt: -1 };
    }

    const tasks = await Task.find(filter).sort(sortOption);

    if (sort === 'priority') {
      tasks.sort((a, b) => (PRIORITY_RANK[b.priority] || 0) - (PRIORITY_RANK[a.priority] || 0));
    }

    res.json({ tasks });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/tasks/stats
 */
export async function getTaskStats(req, res, next) {
  try {
    const owner = req.user._id;
    const now = new Date();

    const [statusAgg, overdue, upcoming] = await Promise.all([
      Task.aggregate([
        { $match: { owner } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Task.countDocuments({
        owner,
        status: { $ne: 'done' },
        dueDate: { $lt: now },
      }),
      Task.find({
        owner,
        status: { $ne: 'done' },
        dueDate: { $gte: now },
      })
        .sort({ dueDate: 1 })
        .limit(5),
    ]);

    const counts = Object.fromEntries(TASK_STATUSES.map((s) => [s, 0]));
    let total = 0;
    for (const entry of statusAgg) {
      if (entry._id in counts) {
        counts[entry._id] = entry.count;
        total += entry.count;
      }
    }

    res.json({ counts, total, overdue, upcoming });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/tasks
 */
export async function createTask(req, res, next) {
  try {
    const { title, description, status, priority, dueDate, tag, order } = req.body;
    const targetStatus = status || 'todo';

    let taskOrder = order;
    if (taskOrder === undefined) {
      taskOrder = await Task.countDocuments({
        owner: req.user._id,
        status: targetStatus,
      });
    }

    const task = await Task.create({
      title,
      description,
      status: targetStatus,
      priority,
      dueDate: dueDate || undefined,
      tag,
      order: taskOrder,
      owner: req.user._id,
    });

    res.status(201).json({ task });
  } catch (err) {
    next(err);
  }
}

/**
 * PUT /api/tasks/:id
 */
export async function updateTask(req, res, next) {
  try {
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });
    if (!task) {
      throw new HttpError(404, 'Task not found');
    }

    const updatableFields = ['title', 'description', 'status', 'priority', 'dueDate', 'tag', 'order'];
    for (const field of updatableFields) {
      if (req.body[field] !== undefined) {
        task[field] = req.body[field];
      }
    }

    await task.save();
    res.json({ task });
  } catch (err) {
    next(err);
  }
}

/**
 * DELETE /api/tasks/:id
 */
export async function deleteTask(req, res, next) {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      owner: req.user._id,
    });

    if (!task) {
      throw new HttpError(404, 'Task not found');
    }

    res.json({ message: 'Task deleted' });
  } catch (err) {
    next(err);
  }
}

/**
 * PATCH /api/tasks/:id/move
 */
export async function moveTask(req, res, next) {
  try {
    const { status, order } = req.body;
    const task = await Task.findOne({ _id: req.params.id, owner: req.user._id });

    if (!task) {
      throw new HttpError(404, 'Task not found');
    }

    task.status = status;
    task.order = order;
    await task.save();

    res.json({ task });
  } catch (err) {
    next(err);
  }
}
