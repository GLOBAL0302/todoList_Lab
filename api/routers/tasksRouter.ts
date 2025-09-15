import express from 'express';
import { Error } from 'mongoose';
import { Task } from '../models/Task';
import { auth, RequestWithUser } from '../middleware/auth';

const tasksRouter = express.Router();

tasksRouter.post('/', auth, async (req, res, next) => {
  const user = (req as RequestWithUser).user;

  try {
    const newTask = {
      user,
      title: req.body.title,
      description: req.body.description,
      status: req.body.status,
    };
    const savedTask = new Task(newTask);
    await savedTask.save();
    res.status(200).send(savedTask);
  } catch (error) {
    if (error instanceof Error.ValidationError) {
      res.status(400).send({ error: error.message });
    }
    next(error);
  }
});

tasksRouter.get('/', auth, async (req, res, next) => {
  try {
    const tasks = await Task.find();
    res.status(200).send(tasks);
  } catch (error) {
    if (error instanceof Error.ValidationError) {
      res.status(400).send({ error: error.message });
    }
    next(error);
  }
});

tasksRouter.put('/:id', auth, async (req, res, next) => {
  const user = (req as RequestWithUser).user;
  const { title, description, status } = req.body;
  try {
    const { id } = req.params;
    const task = await Task.findById({ _id: id });
    if (!task) {
      res.status(400).send({ error: 'Task is not found' });
      return;
    }
    const isAllowed = user._id.toString() === task.user.toString();
    if (!isAllowed) {
      res.status(403).send({ error: "Can not Edit other's tasks" });
      return;
    }
    task.title = title;
    task.description = description;
    task.status = status;
    task.save();
    res.status(200).send(task);
  } catch (error) {
    if (error instanceof Error.ValidationError) {
      res.status(400).send({ error: error.message });
    }
    next(error);
  }
});

tasksRouter.delete('/:id', auth, async (req, res, next) => {
  const user = (req as RequestWithUser).user;
  try {
    const { id } = req.params;
    const task = await Task.findById({ _id: id });
    if (!task) {
      res.status(400).send({ error: 'Task is not found' });
      return;
    }
    const isAllowed = user._id.toString() === task.user.toString();
    if (!isAllowed) {
      res.status(403).send({ error: "Can not delete other's tasks" });
      return;
    }
    await task.deleteOne();
    res.status(200).send({ message: 'Task is deleted' });
  } catch (error) {
    if (error instanceof Error.ValidationError) {
      res.status(400).send({ error: error.message });
    }
    next(error);
  }
});

export default tasksRouter;
