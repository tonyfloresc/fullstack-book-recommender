// src/components/LibrariesTable.jsx
import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Dialog, DialogPanel, DialogTitle } from '@headlessui/react';

import { DataTable } from 'primereact/datatable';
import { Column } from 'primereact/column';
import { Button } from 'primereact/button';

import SearchBar from './SearchBarViewBook.jsx';
import './SearchBarViewBook.css';
import './LibrariesTable.theme.css';

import { getAllLibraries, deleteLibrary } from '../conecctions/api';

export default function LibrariesTable() {
  const [libs, setLibs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState('');

  // delete dialog state
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null); // { id, name }

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAllLibraries();
      const arr = Array.isArray(data)
        ? data
        : (Array.isArray(data?.content) ? data.content : []);
      setLibs(arr);
    } catch (e) {
      console.error('Error loading libraries', e);
      setLibs([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const normalized = useCallback((s) => (s ?? '').toString().toLowerCase().trim(), []);
  const filtered = useMemo(() => {
    const q = normalized(query);
    if (!q) return libs;
    return libs.filter((lib) => {
      const name = normalized(lib.name);
      const address = normalized(lib.address);
      return name.includes(q) || address.includes(q);
    });
  }, [libs, query, normalized]);

  const onAskDelete = (row) => {
    setPendingDelete({ id: row.id, name: row.name });
    setIsDeleteOpen(true);
  };

  const onConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await deleteLibrary(pendingDelete.id);
      // feedback simple en el mismo dialog title
      setPendingDelete((prev) => prev ? { ...prev, deleted: true } : prev);
      // refrescar tabla
      await load();
      // cerrar después de un instante
      setTimeout(() => {
        setIsDeleteOpen(false);
        setPendingDelete(null);
      }, 800);
    } catch (e) {
      console.error('Failed to delete library', e);
      setPendingDelete((prev) => prev ? { ...prev, error: true } : prev);
    }
  };

  const onCancelDelete = () => {
    setIsDeleteOpen(false);
    setPendingDelete(null);
  };

  const actions = (row) => (
    <div className="flex gap-2">
      <Link to={`edit/${row.id}`} className="p-button p-button-outlined p-button-sm" aria-label="Edit library">
        <span className="pi pi-pencil" />
      </Link>
      <Button
        icon="pi pi-trash"
        rounded
        outlined
        severity="danger"
        aria-label="Delete library"
        onClick={() => onAskDelete(row)}
      />
    </div>
  );

  const header = (
    <div className="table-header">
      <SearchBar
        value={query}
        onChange={setQuery}
        placeholder="Search by name or address…"
        debounce={250}
      />
      <div className="table-header__actions">
        <Link to="new" className="p-button">
          <span className="pi pi-plus" />&nbsp;Create Library
        </Link>
      </div>
    </div>
  );

  return (
    <div className="table-wrap">
      <DataTable
        value={Array.isArray(filtered) ? filtered : []}
        loading={loading}
        paginator rows={10} rowsPerPageOptions={[5,10,20]}
        emptyMessage={query ? 'No results for your search' : 'No libraries found'}
        dataKey="id"
        header={header}
        className="vb-datatable"
      >
        <Column field="name" header="Name" sortable />
        <Column field="address" header="Address" sortable />
        <Column header="Actions" body={actions} style={{ width: 120 }} />
      </DataTable>

      {/* Delete confirmation dialog */}
      <Dialog open={isDeleteOpen} onClose={onCancelDelete} className="relative z-50">
        <div className="fixed inset-0 bg-black/40" />
        <div className="fixed inset-0 flex w-screen items-center justify-center p-4">
          <DialogPanel className="max-w-lg space-y-4 border border-gray-100 shadow-2xl bg-white py-7 px-8 rounded-2xl">
            <DialogTitle className="text-lg font-bold">
              {pendingDelete?.deleted
                ? 'Deleted successfully'
                : pendingDelete?.error
                ? 'Failed to delete'
                : `Do you want to delete the library “${pendingDelete?.name ?? ''}”?`}
            </DialogTitle>

            {!pendingDelete?.deleted && !pendingDelete?.error && (
              <p className="text-slate-600">
                This action cannot be undone.
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              {!pendingDelete?.deleted && !pendingDelete?.error ? (
                <>
                  <button
                    type="button"
                    onClick={onCancelDelete}
                    className="btn-secondary px-4 py-2 rounded-xl"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={onConfirmDelete}
                    className="btn-primary px-5 py-2 rounded-xl"
                  >
                    Delete
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onCancelDelete}
                  className="btn-primary px-5 py-2 rounded-xl"
                >
                  Close
                </button>
              )}
            </div>
          </DialogPanel>
        </div>
      </Dialog>
    </div>
  );
}