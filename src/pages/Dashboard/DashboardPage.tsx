import { Topbar } from '../../components/layout/Topbar'
import { MonthSelector } from '../../components/layout/MonthSelector'
import { useUIStore } from '../../store/uiStore'
import { useTransactionsByMonth } from '../../hooks/useTransactions'
import { useDashboardExtras } from '../../hooks/useDashboard'
import { SummaryCards } from './SummaryCards'
import { ExpenseBarChart } from './ExpenseBarChart'
import { CategoryDonut } from './CategoryDonut'
import { RecentTransactions } from './RecentTransactions'
import { Insights } from './Insights'
import { UpcomingCards } from './UpcomingCards'
import { BudgetProgress } from './BudgetProgress'
import { Spinner } from '../../components/ui/Spinner'

export function DashboardPage() {
  const { selectedMonth, selectedYear } = useUIStore()

  const {
    loading: txLoading,
    totalIncome,
    totalExpense,
    balance,
    byCategory,
    topSources,
    recent,
  } = useTransactionsByMonth(selectedYear, selectedMonth)

  const {
    loading: extLoading,
    installmentsTotal,
    upcomingInstallments,
    urgentBoletos,
    overdueBoletos,
    budgets,
  } = useDashboardExtras(selectedYear, selectedMonth)

  return (
    <div className="flex flex-col gap-4 pb-4">
      <Topbar />
      <MonthSelector />

      {txLoading && extLoading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <>
          <SummaryCards
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            balance={balance}
            installmentsTotal={installmentsTotal}
          />

          <ExpenseBarChart currentYear={selectedYear} currentMonth={selectedMonth} />
          <CategoryDonut byCategory={byCategory} />
          <RecentTransactions transactions={recent} />

          <UpcomingCards
            installments={upcomingInstallments}
            boletos={urgentBoletos}
          />

          <BudgetProgress budgets={budgets} byCategory={byCategory} />

          <Insights
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            byCategory={byCategory}
            budgets={budgets}
            overdueBoletos={overdueBoletos.length}
            topSources={topSources}
          />
        </>
      )}
    </div>
  )
}
