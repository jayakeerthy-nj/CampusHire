import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Eye,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import api, { getErrorMessage } from "../lib/api";
import useApi from "../lib/useApi";
import useDebounced from "../lib/useDebounced";
import { useToast } from "../context/ToastContext";
import { formatPackage } from "../lib/format";
import {
  Avatar,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  SearchInput,
  Select,
  TableSkeleton,
  TableWrap,
  Td,
  Th,
} from "../components/ui";
import StudentFormModal from "../components/students/StudentFormModal";
import StudentDetailModal from "../components/students/StudentDetailModal";

export default function Students() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounced(search);
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [placed, setPlaced] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [options, setOptions] = useState({ departments: [], years: [] });

  const { data: students, meta, loading, error, refetch } = useApi(
    () =>
      api.get("/students", {
        params: {
          q: debouncedSearch || undefined,
          department: department || undefined,
          graduation_year: year || undefined,
          placed: placed || undefined,
          page,
          per_page: 10,
        },
      }),
    [debouncedSearch, department, year, placed, page]
  );

  useEffect(() => {
    api
      .get("/meta")
      .then((response) =>
        setOptions({
          departments: response.data.data.departments,
          years: response.data.data.graduation_years,
        })
      )
      .catch(() => { });
  }, []);

  useEffect(() => {
    if (searchParams.get("create") === "1") {
      setEditing(null);
      setFormOpen(true);
      searchParams.delete("create");
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, department, year, placed]);

  const resetFilters = () => {
    setSearch("");
    setDepartment("");
    setYear("");
    setPlaced("");
  };

  const handleDelete = async () => {
    setDeleteLoading(true);
    try {
      await api.delete(`/students/${deleting.id}`);
      toast({ title: "Student deleted", message: `${deleting.name}'s record has been removed.` });
      setDeleting(null);
      refetch();
    } catch (err) {
      toast({ type: "error", title: "Could not delete", message: getErrorMessage(err) });
    } finally {
      setDeleteLoading(false);
    }
  };

  const openEdit = (student) => {
    setSelected(null);
    setEditing(student);
    setFormOpen(true);
  };

  const activeFilters = [department, year, placed, search].filter(Boolean).length;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Student management"
        title="Student records"
        description="Maintain academic profiles, resumes and placement status for every graduating student."
        actions={
          <Button
            icon={Plus}
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            Add student
          </Button>
        }
      />

      <Card padded={false}>
        <div className="flex flex-wrap items-center gap-2.5 border-b border-slate-100 p-4">
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search name, email or enrollment…"
            className="min-w-[240px] flex-1"
          />
          <Select
            options={options.departments}
            placeholder="All departments"
            value={department}
            onChange={(event) => setDepartment(event.target.value)}
            className="w-full sm:w-auto"
          />
          <Select
            options={options.years.map((value) => ({ value: String(value), label: `Batch ${value}` }))}
            placeholder="All batches"
            value={year}
            onChange={(event) => setYear(event.target.value)}
            className="w-full sm:w-auto"
          />
          <Select
            options={[
              { value: "true", label: "Placed" },
              { value: "false", label: "Not placed" },
            ]}
            placeholder="Placement status"
            value={placed}
            onChange={(event) => setPlaced(event.target.value)}
            className="w-full sm:w-auto"
          />
          {activeFilters > 0 && (
            <Button variant="ghost" size="sm" onClick={resetFilters}>
              Clear
            </Button>
          )}
          <span className="ml-auto hidden text-[11.5px] font-medium text-slate-500 sm:block">
            {meta?.total ?? 0} student{meta?.total === 1 ? "" : "s"}
          </span>
        </div>

        {loading && !students ? (
          <TableSkeleton rows={6} cols={5} />
        ) : error ? (
          <ErrorState error={error} onRetry={refetch} />
        ) : students?.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No students match these filters"
            description="Try adjusting the search or add a new student record."
            action={
              <Button
                variant="secondary"
                size="sm"
                icon={UserPlus}
                onClick={() => {
                  setEditing(null);
                  setFormOpen(true);
                }}
              >
                Add student
              </Button>
            }
          />
        ) : (
          <>
            <TableWrap>
              <thead>
                <tr>
                  <Th>Student</Th>
                  <Th>Department</Th>
                  <Th>CGPA</Th>
                  <Th>Backlogs</Th>
                  <Th>Batch</Th>
                  <Th>Placement</Th>
                  <Th className="text-right">Actions</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((student) => (
                  <tr key={student.id} className="group transition hover:bg-slate-50/70">
                    <Td>
                      <div className="flex items-center gap-2.5">
                        <Avatar name={student.name} size="sm" />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-slate-800">{student.name}</p>
                          <p className="truncate text-[11px] text-slate-500">{student.email}</p>
                          <p className="text-[10.5px] font-medium text-slate-400">
                            {student.enrollment_no}
                          </p>
                        </div>
                      </div>
                    </Td>
                    <Td>
                      <p className="max-w-[170px] truncate text-[12.5px] text-slate-700">
                        {student.department}
                      </p>
                    </Td>
                    <Td>
                      <span className="font-semibold text-slate-800">
                        {Number(student.cgpa).toFixed(2)}
                      </span>
                    </Td>
                    <Td>
                      <Badge tone={student.backlogs > 0 ? "rose" : "emerald"}>
                        {student.backlogs} active
                      </Badge>
                    </Td>
                    <Td className="text-[12px]">{student.graduation_year}</Td>
                    <Td>
                      {student.is_placed ? (
                        <div>
                          <Badge tone="emerald">Placed</Badge>
                          <p className="mt-1 text-[10.5px] text-slate-500">
                            {student.placement?.company?.name} ·{" "}
                            {formatPackage(student.placement?.package_lpa)}
                          </p>
                        </div>
                      ) : (
                        <Badge tone="slate">Not placed</Badge>
                      )}
                    </Td>
                    <Td>
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setSelected(student)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-brand-500/15 hover:text-brand-300"
                          title="View profile"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          onClick={() => openEdit(student)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-sky-500/10 hover:text-sky-300"
                          title="Edit student"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          onClick={() => setDeleting(student)}
                          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
                          title="Delete student"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </Td>
                  </tr>
                ))}
              </tbody>
            </TableWrap>
            <Pagination meta={meta} page={page} onPageChange={setPage} />
          </>
        )}
      </Card>

      <StudentFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        student={editing}
        meta={options}
        onSaved={refetch}
      />
      <StudentDetailModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        student={selected}
        onEdit={openEdit}
      />
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={handleDelete}
        loading={deleteLoading}
        title="Delete student record?"
        description={
          deleting
            ? `This removes ${deleting.name}, their applications and placement history.`
            : undefined
        }
        confirmLabel="Delete student"
      />
    </div>
  );
}
