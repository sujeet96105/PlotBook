/**
 * PlotBook — Typed Data Access Layer
 *
 * Centralised CRUD helpers that all screens should use instead of
 * writing inline SQL or importing mockData.
 */

import { db } from './database';
import {
    Colony,
    Plot,
    Buyer,
    Allotment,
    BuyerNote,
    PlotDocument,
    Partner,
    RegistryStep,
    User,
    Note,
    PlotStatusType,
} from '../types/types';

// ─── Helpers ────────────────────────────────────────────────────────────────

function str(val: any): string {
    return val == null ? '' : String(val);
}

function strOrUndef(val: any): string | undefined {
    return val == null ? undefined : String(val);
}

// ─── Colonies ───────────────────────────────────────────────────────────────

export async function getColonies(): Promise<Colony[]> {
    const result = await db.execute(`
    SELECT
      c.id, c.name, c.location, c.total_area, c.description, c.created_at,
      c.map_image_path, c.map_width, c.map_height,
      COUNT(p.id) as totalPlots,
      SUM(CASE WHEN p.status IN ('sold','registry_pending','registry_done') THEN 1 ELSE 0 END) as soldPlots,
      SUM(CASE WHEN p.status = 'registry_pending' THEN 1 ELSE 0 END) as pendingRegistry,
      SUM(CASE WHEN p.status = 'registry_done' THEN 1 ELSE 0 END) as doneRegistry
    FROM colonies c
    LEFT JOIN plots p ON c.id = p.colony_id
    GROUP BY c.id
    ORDER BY c.created_at DESC
  `);

    return ((result.rows as any[]) || []).map((r: any) => ({
        id: str(r.id),
        name: r.name,
        location: r.location,
        totalPlots: r.totalPlots || 0,
        soldPlots: r.soldPlots || 0,
        pendingRegistry: r.pendingRegistry || 0,
        doneRegistry: r.doneRegistry || 0,
        totalArea: strOrUndef(r.total_area),
        description: r.description,
        blueprintUrl: strOrUndef(r.map_image_path),
        blueprintWidth: r.map_width,
        blueprintHeight: r.map_height,
        centerCoordinate: { latitude: 0, longitude: 0 },
        createdAt: r.created_at || '',
    }));
}

export async function getColonyById(id: string | number): Promise<Colony | null> {
    const result = await db.execute(
        `SELECT
       c.id, c.name, c.location, c.total_area, c.description, c.created_at,
       c.map_image_path, c.map_width, c.map_height,
       COUNT(p.id) as totalPlots,
       SUM(CASE WHEN p.status IN ('sold','registry_pending','registry_done') THEN 1 ELSE 0 END) as soldPlots,
       SUM(CASE WHEN p.status = 'registry_pending' THEN 1 ELSE 0 END) as pendingRegistry,
       SUM(CASE WHEN p.status = 'registry_done' THEN 1 ELSE 0 END) as doneRegistry
     FROM colonies c
     LEFT JOIN plots p ON c.id = p.colony_id
     WHERE c.id = ?
     GROUP BY c.id`,
        [Number(id)],
    );

    const rows = (result.rows as any[]) || [];
    if (rows.length === 0) return null;

    const r = rows[0];
    return {
        id: str(r.id),
        name: r.name,
        location: r.location,
        totalPlots: r.totalPlots || 0,
        soldPlots: r.soldPlots || 0,
        pendingRegistry: r.pendingRegistry || 0,
        doneRegistry: r.doneRegistry || 0,
        totalArea: strOrUndef(r.total_area),
        description: r.description,
        blueprintUrl: strOrUndef(r.map_image_path),
        blueprintWidth: r.map_width,
        blueprintHeight: r.map_height,
        centerCoordinate: { latitude: 0, longitude: 0 },
        createdAt: r.created_at || '',
    };
}

export async function updateColony(
    id: string | number,
    data: { name?: string; location?: string; description?: string; totalArea?: number | null; blueprintUrl?: string | null; blueprintWidth?: number | null; blueprintHeight?: number | null; },
): Promise<void> {
    const sets: string[] = [];
    const params: any[] = [];

    if (data.name !== undefined) { sets.push('name = ?'); params.push(data.name); }
    if (data.location !== undefined) { sets.push('location = ?'); params.push(data.location); }
    if (data.description !== undefined) { sets.push('description = ?'); params.push(data.description || null); }
    if (data.totalArea !== undefined) { sets.push('total_area = ?'); params.push(data.totalArea); }
    if (data.blueprintUrl !== undefined) { sets.push('map_image_path = ?'); params.push(data.blueprintUrl); }
    if (data.blueprintWidth !== undefined) { sets.push('map_width = ?'); params.push(data.blueprintWidth); }
    if (data.blueprintHeight !== undefined) { sets.push('map_height = ?'); params.push(data.blueprintHeight); }

    if (sets.length === 0) return;

    params.push(Number(id));
    await db.execute(`UPDATE colonies SET ${sets.join(', ')} WHERE id = ?`, params);
}

export async function deleteColony(id: string | number): Promise<void> {
    await db.execute('DELETE FROM colonies WHERE id = ?', [Number(id)]);
}

// ─── Plots ──────────────────────────────────────────────────────────────────

export async function getPlotsByColony(colonyId: string | number): Promise<Plot[]> {
    const result = await db.execute(
        `SELECT p.id, p.colony_id, p.plot_number, p.area_sqft, p.status, p.polygon_coords, p.dimensions, p.created_at,
            a.buyer_id
     FROM plots p
     LEFT JOIN allotments a ON a.plot_id = p.id
     WHERE p.colony_id = ?
     ORDER BY CAST(p.plot_number AS INTEGER) ASC, p.plot_number ASC`,
        [Number(colonyId)],
    );

    return ((result.rows as any[]) || []).map((r: any) => ({
        id: str(r.id),
        colonyId: str(r.colony_id),
        plotNumber: r.plot_number,
        status: r.status as PlotStatusType,
        areaSqFt: r.area_sqft || 0,
        dimensions: strOrUndef(r.dimensions),
        boundaryCoordinates: r.polygon_coords ? JSON.parse(r.polygon_coords) : [],
        buyerId: strOrUndef(r.buyer_id),
    }));
}

export async function getPlotById(id: string | number): Promise<Plot | null> {
    const result = await db.execute(
        `SELECT p.id, p.colony_id, p.plot_number, p.area_sqft, p.status, p.polygon_coords, p.dimensions, p.created_at,
            a.buyer_id, a.allotment_date
     FROM plots p
     LEFT JOIN allotments a ON a.plot_id = p.id
     WHERE p.id = ?`,
        [Number(id)],
    );

    const rows = (result.rows as any[]) || [];
    if (rows.length === 0) return null;

    const r = rows[0];
    return {
        id: str(r.id),
        colonyId: str(r.colony_id),
        plotNumber: r.plot_number,
        status: r.status as PlotStatusType,
        areaSqFt: r.area_sqft || 0,
        dimensions: strOrUndef(r.dimensions),
        boundaryCoordinates: r.polygon_coords ? JSON.parse(r.polygon_coords) : [],
        buyerId: strOrUndef(r.buyer_id),
        allotmentDate: strOrUndef(r.allotment_date),
    };
}

export async function updatePlotStatus(
    id: string | number,
    status: PlotStatusType,
): Promise<void> {
    await db.execute('UPDATE plots SET status = ? WHERE id = ?', [status, Number(id)]);
}

export async function updatePlot(
    id: string | number,
    data: { plotNumber?: string; areaSqFt?: number; status?: PlotStatusType; dimensions?: string; boundaryCoordinates?: any[] },
): Promise<void> {
    const sets: string[] = [];
    const params: any[] = [];

    if (data.plotNumber !== undefined) { sets.push('plot_number = ?'); params.push(data.plotNumber); }
    if (data.areaSqFt !== undefined) { sets.push('area_sqft = ?'); params.push(data.areaSqFt); }
    if (data.status !== undefined) { sets.push('status = ?'); params.push(data.status); }
    if (data.dimensions !== undefined) { sets.push('dimensions = ?'); params.push(data.dimensions || null); }
    if (data.boundaryCoordinates !== undefined) { sets.push('polygon_coords = ?'); params.push(JSON.stringify(data.boundaryCoordinates)); }

    if (sets.length === 0) return;

    params.push(Number(id));
    await db.execute(`UPDATE plots SET ${sets.join(', ')} WHERE id = ?`, params);
}

/**
 * Unified helper to update plot details AND buyer/allotment if needed.
 */
export async function updatePlotWithBuyer(
    plotId: string | number,
    plotData: { plotNumber?: string; areaSqFt?: number; status?: PlotStatusType; dimensions?: string; },
    buyerData?: { name?: string; phone?: string; },
): Promise<void> {
    // 1) Update plot basic fields
    await updatePlot(plotId, plotData);

    // 2) Handle buyer/allotment if status is NOT 'available' and buyerData is provided
    if (plotData.status && plotData.status !== 'available' && buyerData?.name && buyerData?.phone) {
        // Find or create buyer
        let buyerId: string;
        const existingBuyer = await getUserByPhone(buyerData.phone);
        if (existingBuyer) {
            buyerId = existingBuyer.id;
            // Optionally update name if it changed
            if (buyerData.name && existingBuyer.name !== buyerData.name) {
                await updateBuyer(buyerId, { name: buyerData.name });
            }
        } else {
            // Check if they are already in 'buyers' table (legacy check)
            const result = await db.execute('SELECT id FROM buyers WHERE phone = ?', [buyerData.phone]);
            const rows = (result.rows as any[]) || [];
            if (rows.length > 0) {
                buyerId = str(rows[0].id);
                if (buyerData.name) await updateBuyer(buyerId, { name: buyerData.name });
            } else {
                buyerId = await createBuyer({ name: buyerData.name, phone: buyerData.phone });
            }
        }

        // Check for existing allotment
        const allotment = await getAllotmentByPlot(plotId);
        if (!allotment) {
            // Create new allotment
            await createAllotment(plotId, buyerId, new Date().toISOString().split('T')[0]);
        } else if (allotment.buyerId !== buyerId) {
            // Update buyer on the allotment if it changed
            await db.execute('UPDATE allotments SET buyer_id = ? WHERE id = ?', [Number(buyerId), Number(allotment.id)]);
        }
    } else if (plotData.status === 'available') {
        // If status reset to available, we might want to delete the allotment?
        // For now, let's leave legacy data but logic usually handles it.
        // Actually, dbHelpers.deleteAllotment resets status to available.
        const allotment = await getAllotmentByPlot(plotId);
        if (allotment) {
            await deleteAllotment(allotment.id);
        }
    }
}

export async function deletePlot(id: string | number): Promise<void> {
    await db.execute('DELETE FROM plots WHERE id = ?', [Number(id)]);
}

// ─── Buyers ─────────────────────────────────────────────────────────────────

export async function getBuyers(): Promise<Buyer[]> {
    const result = await db.execute('SELECT * FROM buyers ORDER BY name ASC');
    return ((result.rows as any[]) || []).map((r: any) => ({
        id: str(r.id),
        name: r.name,
        phone: r.phone,
        address: r.address,
    }));
}

export async function getBuyerById(id: string | number): Promise<Buyer | null> {
    const result = await db.execute('SELECT * FROM buyers WHERE id = ?', [Number(id)]);
    const rows = (result.rows as any[]) || [];
    if (rows.length === 0) return null;
    const r = rows[0];
    return { id: str(r.id), name: r.name, phone: r.phone, address: r.address };
}

export async function createBuyer(data: { name: string; phone: string; address?: string }): Promise<string> {
    const result = await db.execute(
        'INSERT INTO buyers (name, phone, address) VALUES (?, ?, ?)',
        [data.name, data.phone, data.address || null],
    );
    return str(result.insertId);
}

export async function updateBuyer(
    id: string | number,
    data: { name?: string; phone?: string; address?: string },
): Promise<void> {
    const sets: string[] = [];
    const params: any[] = [];

    if (data.name !== undefined) { sets.push('name = ?'); params.push(data.name); }
    if (data.phone !== undefined) { sets.push('phone = ?'); params.push(data.phone); }
    if (data.address !== undefined) { sets.push('address = ?'); params.push(data.address || null); }

    if (sets.length === 0) return;
    params.push(Number(id));
    await db.execute(`UPDATE buyers SET ${sets.join(', ')} WHERE id = ?`, params);
}

export async function deleteBuyer(id: string | number): Promise<void> {
    await db.execute('DELETE FROM buyers WHERE id = ?', [Number(id)]);
}

// ─── Allotments ─────────────────────────────────────────────────────────────

export async function getAllotmentByPlot(plotId: string | number): Promise<Allotment | null> {
    const result = await db.execute(
        'SELECT * FROM allotments WHERE plot_id = ?',
        [Number(plotId)],
    );
    const rows = (result.rows as any[]) || [];
    if (rows.length === 0) return null;
    const r = rows[0];
    return {
        id: str(r.id),
        plotId: str(r.plot_id),
        buyerId: str(r.buyer_id),
        allotmentDate: r.allotment_date,
        notes: r.notes,
        createdAt: r.created_at,
    };
}

export async function createAllotment(
    plotId: string | number,
    buyerId: string | number,
    allotmentDate: string,
    notes?: string,
): Promise<string> {
    // 1) Insert allotment
    const result = await db.execute(
        'INSERT INTO allotments (plot_id, buyer_id, allotment_date, notes) VALUES (?, ?, ?, ?)',
        [Number(plotId), Number(buyerId), allotmentDate, notes || null],
    );
    const allotmentId = result.insertId!;

    // 2) Update plot status to 'sold'
    await db.execute("UPDATE plots SET status = 'sold' WHERE id = ?", [Number(plotId)]);

    // 3) Create 5 registry_progress rows (all pending)
    const stepsResult = await db.execute('SELECT id FROM registry_steps ORDER BY step_number ASC');
    const steps = (stepsResult.rows as any[]) || [];
    for (const step of steps) {
        await db.execute(
            'INSERT OR IGNORE INTO registry_progress (allotment_id, step_id, status) VALUES (?, ?, ?)',
            [allotmentId, step.id, 'pending'],
        );
    }

    return str(allotmentId);
}

export async function deleteAllotment(id: string | number): Promise<void> {
    // Get the plot_id to reset its status
    const result = await db.execute('SELECT plot_id FROM allotments WHERE id = ?', [Number(id)]);
    const rows = (result.rows as any[]) || [];
    if (rows.length > 0) {
        await db.execute("UPDATE plots SET status = 'available' WHERE id = ?", [rows[0].plot_id]);
    }
    await db.execute('DELETE FROM allotments WHERE id = ?', [Number(id)]);
}

// ─── Partners / Colony Members ──────────────────────────────────────────────

export async function getPartnersByColony(colonyId: string | number): Promise<Partner[]> {
    const result = await db.execute(
        `SELECT cm.id, cm.colony_id, cm.user_id, cm.role, u.name, u.phone
     FROM colony_members cm
     JOIN users u ON u.id = cm.user_id
     WHERE cm.colony_id = ?
     ORDER BY cm.role ASC, u.name ASC`,
        [Number(colonyId)],
    );

    return ((result.rows as any[]) || []).map((r: any) => {
        const nameParts = (r.name || '').split(' ');
        const initials =
            nameParts.length >= 2
                ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
                : (r.name || 'U').substring(0, 2).toUpperCase();

        return {
            id: str(r.id),
            name: r.name,
            phone: r.phone,
            role: r.role as 'owner' | 'partner' | 'viewer',
            initials,
            colonyId: str(r.colony_id),
        };
    });
}

export async function addPartner(
    colonyId: string | number,
    phone: string,
    role: 'partner' | 'viewer',
): Promise<string> {
    // Find or create user by phone
    let userResult = await db.execute('SELECT id FROM users WHERE phone = ?', [phone]);
    let userId: number;

    if ((userResult.rows as any[])?.length > 0) {
        userId = (userResult.rows as any[])[0].id;
    } else {
        const insertResult = await db.execute(
            'INSERT INTO users (name, phone) VALUES (?, ?)',
            [`User ${phone}`, phone],
        );
        userId = insertResult.insertId!;
    }

    const result = await db.execute(
        'INSERT OR IGNORE INTO colony_members (colony_id, user_id, role) VALUES (?, ?, ?)',
        [Number(colonyId), userId, role],
    );

    return str(result.insertId);
}

export async function removePartner(id: string | number): Promise<void> {
    await db.execute('DELETE FROM colony_members WHERE id = ?', [Number(id)]);
}

export async function updatePartnerRole(
    id: string | number,
    role: 'partner' | 'viewer',
): Promise<void> {
    await db.execute('UPDATE colony_members SET role = ? WHERE id = ?', [role, Number(id)]);
}

// ─── Users ──────────────────────────────────────────────────────────────────

export async function getUserById(id: string | number): Promise<User | null> {
    const result = await db.execute('SELECT * FROM users WHERE id = ?', [Number(id)]);
    const rows = (result.rows as any[]) || [];
    if (rows.length === 0) return null;
    const r = rows[0];
    const nameParts = (r.name || '').split(' ');
    const initials =
        nameParts.length >= 2
            ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
            : (r.name || 'U').substring(0, 2).toUpperCase();
    return { id: str(r.id), name: r.name, phone: r.phone, initials };
}

export async function getUserByPhone(phone: string): Promise<User | null> {
    const result = await db.execute('SELECT * FROM users WHERE phone = ?', [phone]);
    const rows = (result.rows as any[]) || [];
    if (rows.length === 0) return null;
    const r = rows[0];
    const nameParts = (r.name || '').split(' ');
    const initials =
        nameParts.length >= 2
            ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
            : (r.name || 'U').substring(0, 2).toUpperCase();
    return { id: str(r.id), name: r.name, phone: r.phone, initials };
}

export async function createUser(name: string, phone: string): Promise<string> {
    const result = await db.execute(
        'INSERT INTO users (name, phone) VALUES (?, ?)',
        [name, phone],
    );
    return str(result.insertId);
}

// ─── Registry Progress ─────────────────────────────────────────────────────

export async function getRegistryProgress(allotmentId: string | number): Promise<RegistryStep[]> {
    const result = await db.execute(
        `SELECT rp.id, rs.step_name, rp.status, rp.completed_at, rp.notes
     FROM registry_progress rp
     JOIN registry_steps rs ON rs.id = rp.step_id
     WHERE rp.allotment_id = ?
     ORDER BY rs.step_number ASC`,
        [Number(allotmentId)],
    );

    return ((result.rows as any[]) || []).map((r: any) => ({
        id: str(r.id),
        name: r.step_name,
        status: r.status as 'pending' | 'in_progress' | 'done',
        completedDate: r.completed_at,
        notes: r.notes,
    }));
}

export async function updateRegistryStep(
    progressId: string | number,
    status: 'pending' | 'in_progress' | 'done',
): Promise<void> {
    const completedAt = status === 'done' ? new Date().toISOString().split('T')[0] : null;
    await db.execute(
        'UPDATE registry_progress SET status = ?, completed_at = ? WHERE id = ?',
        [status, completedAt, Number(progressId)],
    );
}

/**
 * Check if all registry steps for a given allotment are done,
 * and if so update the plot status to 'registry_done'.
 */
export async function checkAndUpdateRegistryCompletion(
    allotmentId: string | number,
): Promise<boolean> {
    const result = await db.execute(
        `SELECT COUNT(*) as total,
            SUM(CASE WHEN status = 'done' THEN 1 ELSE 0 END) as doneCount
     FROM registry_progress WHERE allotment_id = ?`,
        [Number(allotmentId)],
    );

    const row = ((result.rows as any[]) || [])[0];
    if (row && row.total > 0 && row.total === row.doneCount) {
        // All steps done → update plot status
        const allotment = await db.execute(
            'SELECT plot_id FROM allotments WHERE id = ?',
            [Number(allotmentId)],
        );
        const allotRows = (allotment.rows as any[]) || [];
        if (allotRows.length > 0) {
            await db.execute(
                "UPDATE plots SET status = 'registry_done' WHERE id = ?",
                [allotRows[0].plot_id],
            );
        }
        return true;
    }

    // If at least one step is in_progress or done but not all → registry_pending
    if (row && row.doneCount > 0 && row.doneCount < row.total) {
        const allotment = await db.execute(
            'SELECT plot_id FROM allotments WHERE id = ?',
            [Number(allotmentId)],
        );
        const allotRows = (allotment.rows as any[]) || [];
        if (allotRows.length > 0) {
            await db.execute(
                "UPDATE plots SET status = 'registry_pending' WHERE id = ?",
                [allotRows[0].plot_id],
            );
        }
    }

    return false;
}

// ─── Documents ──────────────────────────────────────────────────────────────

export async function getDocuments(filters?: {
    colonyId?: string | number;
    plotId?: string | number;
    type?: string;
}): Promise<PlotDocument[]> {
    let query = `
    SELECT d.id, d.name, d.file_path, d.file_type, d.uploaded_by_id, d.colony_id, d.plot_id,
           d.allotment_id, d.created_at, u.name as uploaded_by_name
    FROM documents d
    LEFT JOIN users u ON u.id = d.uploaded_by_id
    WHERE 1=1
  `;
    const params: any[] = [];

    if (filters?.colonyId) {
        query += ' AND d.colony_id = ?';
        params.push(Number(filters.colonyId));
    }
    if (filters?.plotId) {
        query += ' AND d.plot_id = ?';
        params.push(Number(filters.plotId));
    }
    if (filters?.type) {
        query += ' AND d.file_type = ?';
        params.push(filters.type);
    }

    query += ' ORDER BY d.created_at DESC';

    const result = await db.execute(query, params);

    return ((result.rows as any[]) || []).map((r: any) => ({
        id: str(r.id),
        name: r.name,
        type: (r.file_type || 'other') as PlotDocument['type'],
        uploadDate: r.created_at || '',
        uploadedBy: r.uploaded_by_name || 'Unknown',
        fileType: r.file_path?.endsWith('.pdf') ? 'pdf' as const : 'image' as const,
        plotId: strOrUndef(r.plot_id),
        colonyId: strOrUndef(r.colony_id),
    }));
}

export async function createDocument(data: {
    name: string;
    filePath: string;
    fileType: string;
    uploadedById: number;
    colonyId?: number;
    plotId?: number;
    allotmentId?: number;
}): Promise<string> {
    const result = await db.execute(
        `INSERT INTO documents (name, file_path, file_type, uploaded_by_id, colony_id, plot_id, allotment_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
            data.name,
            data.filePath,
            data.fileType,
            data.uploadedById,
            data.colonyId || null,
            data.plotId || null,
            data.allotmentId || null,
        ],
    );
    return str(result.insertId);
}

export async function deleteDocument(id: string | number): Promise<void> {
    await db.execute('DELETE FROM documents WHERE id = ?', [Number(id)]);
}

// ─── Buyer Notes ────────────────────────────────────────────────────────────

export async function getNotesByAllotment(allotmentId: string | number): Promise<BuyerNote[]> {
    const result = await db.execute(
        `SELECT bn.id, bn.allotment_id, bn.noted_by_id, bn.note, bn.created_at, u.name as noted_by_name
     FROM buyer_notes bn
     LEFT JOIN users u ON u.id = bn.noted_by_id
     WHERE bn.allotment_id = ?
     ORDER BY bn.created_at DESC`,
        [Number(allotmentId)],
    );

    return ((result.rows as any[]) || []).map((r: any) => ({
        id: str(r.id),
        allotmentId: str(r.allotment_id),
        notedById: str(r.noted_by_id),
        notedByName: r.noted_by_name,
        note: r.note,
        createdAt: r.created_at || '',
    }));
}

export async function addNote(
    allotmentId: string | number,
    userId: string | number,
    text: string,
): Promise<string> {
    const result = await db.execute(
        'INSERT INTO buyer_notes (allotment_id, noted_by_id, note) VALUES (?, ?, ?)',
        [Number(allotmentId), Number(userId), text],
    );
    return str(result.insertId);
}
