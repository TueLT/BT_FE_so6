import { useEffect, useMemo, useRef, useState } from 'react'
import { ErrorMessage, Field, Form, Formik } from 'formik'

const KPI_CARDS = [
  {
    title: 'Doanh thu',
    value: '$84,320',
    delta: '+12%',
    trend: 'up',
    note: 'Tháng này',
    accent: 'bg-emerald-400',
  },
  {
    title: 'Hóa đơn mới',
    value: '48',
    delta: '-3%',
    trend: 'down',
    note: '7 ngày',
    accent: 'bg-sky-400',
  },
  {
    title: 'Sự cố',
    value: '3',
    delta: '-1',
    trend: 'down',
    note: 'Hôm nay',
    accent: 'bg-amber-400',
  },
]

const OPS_METRICS = [
  {
    label: 'SLA',
    value: 93,
    tone: 'bg-emerald-500',
  },
  {
    label: 'Tốc độ xử lý',
    value: 78,
    tone: 'bg-amber-500',
  },
]

const INITIAL_ROWS = [
  {
    id: 'INV-2048',
    client: 'Aurora Studio',
    owner: 'Mira Lane',
    amount: 1840,
    status: 'Đã thanh toán',
    date: '06 Thg 5',
  },
  {
    id: 'INV-2049',
    client: 'Northwind',
    owner: 'James Hu',
    amount: 4230,
    status: 'Chờ xử lý',
    date: '06 Thg 5',
  },
  {
    id: 'INV-2050',
    client: 'Cobalt Labs',
    owner: 'Irina Sol',
    amount: 2890,
    status: 'Đã thanh toán',
    date: '05 Thg 5',
  },
  {
    id: 'INV-2051',
    client: 'Magenta Works',
    owner: 'Aria Gomez',
    amount: 1210,
    status: 'Quá hạn',
    date: '05 Thg 5',
  },
  {
    id: 'INV-2052',
    client: 'Vanguard Media',
    owner: 'Zane Carter',
    amount: 3560,
    status: 'Chờ xử lý',
    date: '04 Thg 5',
  },
  {
    id: 'INV-2053',
    client: 'Signal Point',
    owner: 'Noah Kim',
    amount: 980,
    status: 'Đã thanh toán',
    date: '03 Thg 5',
  },
]

const ACTIVITY = [
  {
    title: 'Đã xử lý 12 yêu cầu',
    detail: 'Không có cảnh báo mới.',
    time: '2 giờ trước',
    tone: 'bg-emerald-500',
  },
  {
    title: 'Báo cáo tuần đã gửi',
    detail: 'Đã gửi cho quản lý khu vực.',
    time: 'Hôm qua',
    tone: 'bg-sky-500',
  },
]

const STATUS_STYLES = {
  'Đã thanh toán': 'border-emerald-200 bg-emerald-100 text-emerald-900',
  'Chờ xử lý': 'border-amber-200 bg-amber-100 text-amber-900',
  'Quá hạn': 'border-rose-200 bg-rose-100 text-rose-900',
}

const STATUS_OPTIONS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'Đã thanh toán', label: 'Đã thanh toán' },
  { value: 'Chờ xử lý', label: 'Chờ xử lý' },
  { value: 'Quá hạn', label: 'Quá hạn' },
]


const PAGE_SIZE = 5

const classNames = (...values) => values.filter(Boolean).join(' ')

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(value)

const validateInvoice = (values) => {
  const errors = {}

  if (!values.client.trim()) {
    errors.client = 'Vui lòng nhập khách hàng'
  }

  if (!values.owner.trim()) {
    errors.owner = 'Vui lòng nhập người phụ trách'
  }

  if (!values.amount || Number(values.amount) <= 0) {
    errors.amount = 'Vui lòng nhập số tiền hợp lệ'
  }

  return errors
}

const StatCard = ({ title, value, delta, trend, note, accent, delay = 0 }) => (
  <div
    className="card relative overflow-hidden p-6 animate-rise"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className={classNames('absolute inset-x-0 top-0 h-1', accent)} />
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">
        {title}
      </span>
      <span
        className={classNames(
          'pill border-transparent',
          trend === 'up'
            ? 'bg-emerald-100 text-emerald-900'
            : 'bg-rose-100 text-rose-900',
        )}
      >
        {delta}
      </span>
    </div>
    <div className="mt-4 text-3xl font-semibold text-ink tracking-tight">
      {value}
    </div>
    <div className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
      {note}
    </div>
  </div>
)

const MetricRow = ({ label, value, tone }) => (
  <div>
    <div className="flex items-center justify-between text-sm text-slate-600">
      <span className="font-semibold text-ink">{label}</span>
      <span>{value}%</span>
    </div>
    <div className="mt-2 h-2 w-full rounded-full bg-slate-200/70">
      <div className={classNames('h-2 rounded-full', tone)} style={{ width: `${value}%` }} />
    </div>
  </div>
)

const ActivityItem = ({ title, detail, time, tone }) => (
  <div className="relative rounded-2xl border border-slate-200/70 bg-white/80 p-4 pl-10">
    <span
      className={classNames(
        'absolute left-3 top-5 h-3 w-3 rounded-full border border-white/80 shadow-soft',
        tone,
      )}
    />
    <div className="flex items-center justify-between gap-2">
      <span className="text-sm font-semibold text-ink">{title}</span>
      <span className="text-xs uppercase tracking-[0.2em] text-slate-500">
        {time}
      </span>
    </div>
    <p className="mt-2 text-sm text-slate-600 leading-relaxed">{detail}</p>
  </div>
)

function App() {
  const [rows, setRows] = useState(INITIAL_ROWS)
  const [filters, setFilters] = useState({ search: '', status: 'all' })
  const [page, setPage] = useState(1)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [lastCreated, setLastCreated] = useState(null)
  const [isStatusOpen, setIsStatusOpen] = useState(false)
  const statusButtonRef = useRef(null)
  const statusMenuRef = useRef(null)

  const filteredRows = useMemo(() => {
    const query = filters.search.trim().toLowerCase()

    return rows.filter((row) => {
      const matchesSearch =
        !query ||
        row.id.toLowerCase().includes(query) ||
        row.client.toLowerCase().includes(query) ||
        row.owner.toLowerCase().includes(query)
      const matchesStatus =
        filters.status === 'all' || row.status === filters.status

      return matchesSearch && matchesStatus
    })
  }, [rows, filters])

  const pageCount = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE))
  const safePage = Math.min(page, pageCount)
  const pageStart = filteredRows.length ? (safePage - 1) * PAGE_SIZE + 1 : 0
  const pageEnd = Math.min(safePage * PAGE_SIZE, filteredRows.length)

  const pagedRows = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE
    const end = safePage * PAGE_SIZE
    return filteredRows.slice(start, end)
  }, [filteredRows, safePage])

  useEffect(() => {
    if (page !== safePage) {
      setPage(safePage)
    }
  }, [page, safePage])

  useEffect(() => {
    if (!isModalOpen) {
      return undefined
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsModalOpen(false)
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [isModalOpen])

  useEffect(() => {
    if (!isStatusOpen) {
      return undefined
    }

    const onClickOutside = (event) => {
      if (
        statusMenuRef.current?.contains(event.target) ||
        statusButtonRef.current?.contains(event.target)
      ) {
        return
      }
      setIsStatusOpen(false)
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsStatusOpen(false)
      }
    }

    document.addEventListener('mousedown', onClickOutside)
    document.addEventListener('keydown', onKeyDown)

    return () => {
      document.removeEventListener('mousedown', onClickOutside)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [isStatusOpen])

  const applyFilters = (values) => {
    setFilters(values)
    setPage(1)
  }

  const handleCreateInvoice = (values, actions) => {
    const entry = {
      id: `INV-${Math.floor(2000 + Math.random() * 6000)}`,
      client: values.client.trim(),
      owner: values.owner.trim(),
      amount: Number(values.amount),
      status: values.status,
      date: 'Hôm nay',
    }

    setRows((prev) => [entry, ...prev])
    setLastCreated(entry)
    setIsModalOpen(false)
    actions.resetForm()
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 grid-overlay opacity-40" />
        <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-slate-200/50 blur-[120px] animate-float" />
        <div
          className="absolute right-0 top-0 h-96 w-96 rounded-full bg-sky-200/40 blur-[140px] animate-float"
          style={{ animationDelay: '2s' }}
        />
        <div
          className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-emerald-200/35 blur-[130px] animate-float"
          style={{ animationDelay: '4s' }}
        />
      </div>

      <div className="relative mx-auto flex max-w-7xl flex-col gap-12 px-6 py-14">
        <header className="grid gap-8 lg:grid-cols-[1.6fr,0.9fr] lg:items-center animate-rise">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="pill border-emerald-200 bg-emerald-100 text-emerald-900">
                Đang hoạt động
              </span>
              <span className="pill border-slate-200 bg-white/80 text-slate-600">
                11 Thg 5, 2026
              </span>
            </div>
            <div>
              <p className="eyebrow">Dashboard</p>
              <h1 className="text-4xl font-semibold tracking-tight md:text-5xl lg:text-[3.6rem]">
                Bảng điều khiển tổng quan
              </h1>
              <p className="mt-4 max-w-xl text-sm text-slate-600 leading-relaxed md:text-base">
                Tóm tắt nhanh doanh thu, hóa đơn và SLA.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button className="btn-ghost" type="button">
                Tải báo cáo
              </button>
              <button
                className="btn-primary"
                type="button"
                onClick={() => setIsModalOpen(true)}
              >
                Hóa đơn mới
              </button>
            </div>
          </div>

          <div className="card p-7">
            <div className="eyebrow">Tóm tắt</div>
            <div className="mt-5 space-y-4">
              <div>
                <div className="text-2xl font-semibold text-ink tracking-tight">
                  Cập nhật 09:40
                </div>
                <p className="text-sm text-slate-600">Đồng bộ 3 phút trước</p>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-600">
                <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-glow" />
                3 khu vực ổn định
              </div>
              <div className="divider" />
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Ưu tiên</span>
                <span className="font-semibold text-ink">2</span>
              </div>
            </div>
          </div>
        </header>

        <section
          className="grid gap-6 xl:grid-cols-[1.6fr,0.9fr] animate-rise"
          style={{ animationDelay: '120ms' }}
        >
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {KPI_CARDS.map((card, index) => (
              <StatCard key={card.title} {...card} delay={index * 80} />
            ))}
          </div>

          <div className="card p-7">
            <div className="eyebrow">Chỉ số</div>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight">
              SLA & xử lý
            </h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">Theo dõi nhanh.</p>

            <div className="mt-6 space-y-4">
              {OPS_METRICS.map((metric) => (
                <MetricRow key={metric.label} {...metric} />
              ))}
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200/70 bg-white/80 p-4">
              <div className="eyebrow">Ghi chú</div>
              <div className="mt-2 text-sm text-ink leading-relaxed">
                Không có cảnh báo mới.
              </div>
            </div>
          </div>
        </section>

        <section
          className="grid gap-6 xl:grid-cols-[1.7fr,0.9fr] animate-rise"
          style={{ animationDelay: '220ms' }}
        >
          <div className="card p-7">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="eyebrow">Hóa đơn</div>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  Danh sách
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Xem hóa đơn gần đây.
                </p>
              </div>
              <div className="flex flex-wrap gap-2 text-sm">
                <span className="pill border-emerald-200 bg-emerald-100 text-emerald-900">
                  Thu 78%
                </span>
                <span className="pill border-amber-200 bg-amber-100 text-amber-900">
                  Chờ 14
                </span>
              </div>
            </div>

            <Formik initialValues={filters} onSubmit={applyFilters}>
              {({ handleSubmit, resetForm, setFieldValue, values }) => (
                <Form
                  onSubmit={handleSubmit}
                  className="mt-6 grid gap-4 rounded-2xl border border-slate-200/70 bg-white/80 p-4 md:grid-cols-[1.6fr,0.8fr,auto]"
                >
                  <div>
                    <label className="field-label">Tìm</label>
                    <Field
                      className="field mt-2"
                      name="search"
                      placeholder="Mã hoặc khách hàng"
                    />
                  </div>
                  <div>
                    <label className="field-label">Trạng thái</label>
                    <div className="relative mt-2">
                      <button
                        ref={statusButtonRef}
                        type="button"
                        className="select flex items-center justify-between gap-3"
                        aria-haspopup="listbox"
                        aria-expanded={isStatusOpen}
                        onClick={() => setIsStatusOpen((prev) => !prev)}
                      >
                        <span>
                          {
                            STATUS_OPTIONS.find(
                              (option) => option.value === values.status,
                            )?.label
                          }
                        </span>
                        <span className="sr-only">Toggle</span>
                      </button>
                      <div
                        ref={statusMenuRef}
                        className={classNames(
                          'absolute z-20 mt-2 w-full overflow-hidden rounded-2xl border border-slate-200/70 bg-white/95 shadow-soft backdrop-blur-md',
                          isStatusOpen ? 'block' : 'hidden',
                        )}
                        role="listbox"
                      >
                        {STATUS_OPTIONS.map((option) => {
                          const isActive = values.status === option.value
                          return (
                            <button
                              key={option.value}
                              type="button"
                              role="option"
                              aria-selected={isActive}
                              onClick={() => {
                                setFieldValue('status', option.value)
                                setIsStatusOpen(false)
                              }}
                              className={classNames(
                                'flex w-full items-center justify-between px-4 py-2 text-sm transition',
                                isActive
                                  ? 'bg-slate-50 font-semibold text-ink'
                                  : 'text-slate-600 hover:bg-slate-50 hover:text-ink',
                              )}
                            >
                              <span>{option.label}</span>
                              {isActive ? (
                                <span className="text-xs text-slate-400">✓</span>
                              ) : null}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                    <Field type="hidden" name="status" />
                  </div>
                  <div className="flex items-end gap-2">
                    <button className="btn-primary" type="submit">
                      Áp dụng
                    </button>
                    <button
                      className="btn-ghost"
                      type="button"
                      onClick={() => {
                        resetForm()
                        applyFilters({ search: '', status: 'all' })
                      }}
                    >
                      Đặt lại
                    </button>
                  </div>
                </Form>
              )}
            </Formik>

            <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200/70 bg-white/80">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-white/90 text-xs uppercase tracking-[0.2em] text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Mã</th>
                    <th className="px-4 py-3">Khách hàng</th>
                    <th className="px-4 py-3">Phụ trách</th>
                    <th className="px-4 py-3 text-right">Số tiền</th>
                    <th className="px-4 py-3">Trạng thái</th>
                    <th className="px-4 py-3">Ngày</th>
                  </tr>
                </thead>
                <tbody className="text-sm text-ink">
                  {pagedRows.length === 0 ? (
                    <tr>
                      <td
                        className="px-4 py-10 text-center text-slate-500"
                        colSpan={6}
                      >
                        Không có hóa đơn phù hợp. Hãy điều chỉnh bộ lọc.
                      </td>
                    </tr>
                  ) : (
                    pagedRows.map((row) => (
                      <tr key={row.id} className="border-t border-slate-200/70 hover:bg-slate-50/70">
                        <td className="px-4 py-4 font-semibold">{row.id}</td>
                        <td className="px-4 py-4">{row.client}</td>
                        <td className="px-4 py-4">{row.owner}</td>
                        <td className="px-4 py-4 text-right">
                          {formatCurrency(row.amount)}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={classNames('pill', STATUS_STYLES[row.status])}
                          >
                            {row.status}
                          </span>
                        </td>
                        <td className="px-4 py-4 text-slate-500">{row.date}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm">
              <div className="text-slate-500">
                {pageStart}-{pageEnd} / {filteredRows.length}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  className="btn-soft"
                  type="button"
                  onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                  disabled={safePage === 1}
                >
                  Trước
                </button>
                {Array.from({ length: pageCount }, (_, index) => index + 1).map(
                  (number) => (
                    <button
                      key={number}
                      className={classNames(
                        'h-9 w-9 rounded-full border text-sm font-semibold transition',
                        number === safePage
                          ? 'border-accent bg-accent text-white shadow-soft'
                          : 'border-slate-200/70 bg-white/80 text-ink hover:border-slate-300',
                      )}
                      type="button"
                      onClick={() => setPage(number)}
                    >
                      {number}
                    </button>
                  ),
                )}
                <button
                  className="btn-soft"
                  type="button"
                  onClick={() =>
                    setPage((prev) => Math.min(pageCount, prev + 1))
                  }
                  disabled={safePage === pageCount}
                >
                  Sau
                </button>
              </div>
            </div>
          </div>

          <div className="card p-7">
            <div className="space-y-2">
              <div className="eyebrow">Hoạt động</div>
              <h2 className="text-2xl font-semibold tracking-tight">Gần đây</h2>
              <p className="text-sm text-slate-600 leading-relaxed">2 cập nhật mới.</p>
            </div>

            <div className="relative mt-6">
              <div className="absolute left-4 top-2 h-full w-px bg-slate-200/70" />
              <div className="space-y-4">
                {ACTIVITY.map((item) => (
                  <ActivityItem key={item.title} {...item} />
                ))}
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-slate-200/70 bg-white/80 p-4">
              <div className="eyebrow">Mới tạo</div>
              {lastCreated ? (
                <div className="mt-2 text-sm text-ink">
                  {lastCreated.client} - {formatCurrency(lastCreated.amount)}
                  <span className="text-slate-500"> ({lastCreated.id})</span>
                </div>
              ) : (
                <div className="mt-2 text-sm text-slate-600">
                  Hãy tạo hóa đơn mới để cập nhật dòng hoạt động.
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="card-solid w-full max-w-lg p-6"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Tạo hóa đơn"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="eyebrow">Hóa đơn mới</div>
                <h2 className="mt-2 text-2xl font-semibold tracking-tight">
                  Tạo hóa đơn
                </h2>
              </div>
              <button
                className="btn-ghost"
                type="button"
                onClick={() => setIsModalOpen(false)}
              >
                Đóng
              </button>
            </div>

            <Formik
              initialValues={{
                client: '',
                owner: '',
                amount: '',
                status: 'Chờ xử lý',
              }}
              validate={validateInvoice}
              onSubmit={handleCreateInvoice}
            >
              {({ isSubmitting }) => (
                <Form className="mt-6 space-y-4">
                  <div>
                    <label className="field-label">Khách hàng</label>
                    <Field
                      className="field mt-2"
                      name="client"
                      placeholder="Tên khách hàng"
                    />
                    <ErrorMessage
                      className="mt-1 text-xs text-rose-600"
                      component="div"
                      name="client"
                    />
                  </div>
                  <div>
                    <label className="field-label">Phụ trách</label>
                    <Field
                      className="field mt-2"
                      name="owner"
                      placeholder="Người phụ trách"
                    />
                    <ErrorMessage
                      className="mt-1 text-xs text-rose-600"
                      component="div"
                      name="owner"
                    />
                  </div>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div>
                      <label className="field-label">Số tiền</label>
                      <Field
                        className="field mt-2"
                        name="amount"
                        placeholder="0"
                        type="number"
                        min="0"
                        step="50"
                      />
                      <ErrorMessage
                        className="mt-1 text-xs text-rose-600"
                        component="div"
                        name="amount"
                      />
                    </div>
                    <div>
                      <label className="field-label">Trạng thái</label>
                      <Field as="select" className="select mt-2" name="status">
                        <option value="Đã thanh toán">Đã thanh toán</option>
                        <option value="Chờ xử lý">Chờ xử lý</option>
                        <option value="Quá hạn">Quá hạn</option>
                      </Field>
                    </div>
                  </div>
                  <div className="flex flex-wrap justify-end gap-2 pt-2">
                    <button
                      className="btn-ghost"
                      type="button"
                      onClick={() => setIsModalOpen(false)}
                    >
                      Hủy
                    </button>
                    <button
                      className="btn-primary"
                      type="submit"
                      disabled={isSubmitting}
                    >
                      Lưu hóa đơn
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}
    </div>
  )
}

export default App