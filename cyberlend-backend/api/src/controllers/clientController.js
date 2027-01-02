import Client from '../models/Client.js';
import { logActivity } from '../utils/activityLog.js';

export async function createClient(req, res, next) {
  try {
    const data = { ...req.body, registeredBy: req.user.id };
    // A client's location, if provided at creation, locks immediately.
    if (data.location) data.locationLocked = true;

    const client = await Client.create(data);
    await logActivity(req, 'create', 'Client', client._id, { name: client.name });
    res.status(201).json(client);
  } catch (err) {
    next(err);
  }
}

export async function getClients(req, res, next) {
  try {
    const filter = req.user.role === 'staff' ? { registeredBy: req.user.id } : {};
    const clients = await Client.find(filter).sort({ createdAt: -1 });
    res.json(clients);
  } catch (err) {
    next(err);
  }
}

export async function getClientById(req, res, next) {
  try {
    const client = await Client.findById(req.params.id);
    if (!client) return res.status(404).json({ error: 'Client not found' });
    if (req.user.role === 'staff' && String(client.registeredBy) !== req.user.id) {
      return res.status(403).json({ error: 'Not your client' });
    }
    res.json(client);
  } catch (err) {
    next(err);
  }
}

export async function updateClient(req, res, next) {
  try {
    const existing = await Client.findById(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Client not found' });
    if (req.user.role === 'staff' && String(existing.registeredBy) !== req.user.id) {
      return res.status(403).json({ error: 'Not your client' });
    }

    const updates = { ...req.body };
    if (updates.location) {
      if (existing.locationLocked) {
        return res.status(400).json({ error: 'Location is locked and cannot be changed' });
      }
      updates.locationLocked = true; // locks itself the moment it's first set
    }
    delete updates.registeredBy; // never reassignable via this endpoint

    const client = await Client.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    await logActivity(req, 'update', 'Client', client._id, { name: client.name });
    res.json(client);
  } catch (err) {
    next(err);
  }
}

export async function deleteClient(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only an admin can delete a client' });
    }
    const client = await Client.findByIdAndDelete(req.params.id);
    if (!client) return res.status(404).json({ error: 'Client not found' });
    await logActivity(req, 'delete', 'Client', client._id, { name: client.name });
    res.json({ message: 'Client deleted' });
  } catch (err) {
    next(err);
  }
}