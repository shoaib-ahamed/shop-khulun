"use client"

import { useState } from "react"
import { usePOSStore } from "@/lib/pos-store"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowLeft, Wallet, Lock, Unlock, ArrowUpRight, ArrowDownRight, AlertCircle } from "lucide-react"
import { cn } from "@/lib/utils"

export function CashManagementScreen() {
  const { language, currentSession, openRegister, closeRegister, addCashMovement, setCurrentScreen } = usePOSStore()

  const [startingCash, setStartingCash] = useState("")
  const [closingCash, setClosingCash] = useState("")
  const [adjustmentAmount, setAdjustmentAmount] = useState("")
  const [adjustmentNote, setAdjustmentNote] = useState("")

  const handleOpenRegister = () => {
    const amount = Number(startingCash)
    if (amount >= 0) {
      openRegister(amount)
      setStartingCash("")
    }
  }

  const handleCloseRegister = () => {
    const amount = Number(closingCash)
    if (amount >= 0) {
      closeRegister(amount)
      setClosingCash("")
    }
  }

  const handleAddAdjustment = () => {
    const amount = Number(adjustmentAmount)
    if (amount !== 0 && adjustmentNote) {
      addCashMovement({
        type: "adjustment",
        amount,
        description: adjustmentNote,
      })
      setAdjustmentAmount("")
      setAdjustmentNote("")
    }
  }

  const formatTime = (date: Date) => {
    return new Date(date).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
  }

  const difference = currentSession
    ? (currentSession.actualCash ?? currentSession.expectedCash) - currentSession.expectedCash
    : 0

  return (
    <div className="h-full flex flex-col bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3 flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setCurrentScreen("pos")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <h1 className="text-lg font-bold">{language === "bn" ? "ক্যাশ ম্যানেজমেন্ট" : "Cash Management"}</h1>
      </header>

      <div className="flex-1 overflow-y-auto p-4">
        {!currentSession ? (
          /* Open register form */
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5" />
                {language === "bn" ? "রেজিস্টার খুলুন" : "Open Register"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm text-muted-foreground">
                  {language === "bn" ? "শুরুর নগদ" : "Starting Cash"}
                </label>
                <Input
                  type="number"
                  placeholder="৳0"
                  value={startingCash}
                  onChange={(e) => setStartingCash(e.target.value)}
                  className="mt-1"
                />
              </div>
              <Button
                className="w-full bg-success hover:bg-success/90 text-success-foreground"
                onClick={handleOpenRegister}
              >
                <Unlock className="w-4 h-4 mr-2" />
                {language === "bn" ? "রেজিস্টার খুলুন" : "Open Register"}
              </Button>
            </CardContent>
          </Card>
        ) : currentSession.closedAt ? (
          /* Closed register summary */
          <Card className="max-w-md mx-auto">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lock className="w-5 h-5" />
                {language === "bn" ? "শিফট রিপোর্ট" : "Shift Report"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{language === "bn" ? "শুরুর নগদ" : "Starting"}</p>
                  <p className="text-lg font-bold">৳{currentSession.startingCash}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{language === "bn" ? "প্রত্যাশিত" : "Expected"}</p>
                  <p className="text-lg font-bold">৳{currentSession.expectedCash}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{language === "bn" ? "প্রকৃত" : "Actual"}</p>
                  <p className="text-lg font-bold">৳{currentSession.actualCash}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{language === "bn" ? "পার্থক্য" : "Difference"}</p>
                  <p
                    className={cn(
                      "text-lg font-bold",
                      difference > 0 && "text-success",
                      difference < 0 && "text-destructive",
                    )}
                  >
                    {difference >= 0 ? "+" : ""}৳{difference}
                  </p>
                </div>
              </div>

              <Button className="w-full" onClick={() => openRegister(0)}>
                {language === "bn" ? "নতুন শিফট শুরু করুন" : "Start New Shift"}
              </Button>
            </CardContent>
          </Card>
        ) : (
          /* Active session */
          <div className="space-y-4 max-w-2xl mx-auto">
            {/* Summary cards */}
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {language === "bn" ? "শুরুর নগদ" : "Starting Cash"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">৳{currentSession.startingCash}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {language === "bn" ? "প্রত্যাশিত নগদ" : "Expected Cash"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-success">৳{currentSession.expectedCash}</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    {language === "bn" ? "শিফট শুরু" : "Shift Started"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-bold">{formatTime(currentSession.openedAt)}</p>
                </CardContent>
              </Card>
            </div>

            {/* Cash movements */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{language === "bn" ? "ক্যাশ মুভমেন্ট" : "Cash Movements"}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {currentSession.movements.map((movement) => (
                    <div
                      key={movement.id}
                      className="flex items-center justify-between py-2 border-b border-border last:border-0"
                    >
                      <div className="flex items-center gap-2">
                        {movement.type === "sale" && <ArrowUpRight className="w-4 h-4 text-success" />}
                        {movement.type === "refund" && <ArrowDownRight className="w-4 h-4 text-destructive" />}
                        {movement.type === "opening" && <Unlock className="w-4 h-4 text-primary" />}
                        {movement.type === "adjustment" && <Wallet className="w-4 h-4 text-warning" />}
                        <div>
                          <p className="text-sm font-medium">{movement.description}</p>
                          <p className="text-xs text-muted-foreground">{formatTime(movement.createdAt)}</p>
                        </div>
                      </div>
                      <p
                        className={cn(
                          "font-semibold",
                          movement.type === "sale" && "text-success",
                          movement.type === "refund" && "text-destructive",
                        )}
                      >
                        {movement.amount >= 0 ? "+" : ""}৳{movement.amount}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Add adjustment */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">{language === "bn" ? "ক্যাশ অ্যাডজাস্টমেন্ট" : "Cash Adjustment"}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-3">
                  <Input
                    type="number"
                    placeholder={language === "bn" ? "পরিমাণ (± )" : "Amount (±)"}
                    value={adjustmentAmount}
                    onChange={(e) => setAdjustmentAmount(e.target.value)}
                  />
                  <Input
                    placeholder={language === "bn" ? "নোট" : "Note"}
                    value={adjustmentNote}
                    onChange={(e) => setAdjustmentNote(e.target.value)}
                  />
                </div>
                <Button
                  variant="outline"
                  className="w-full bg-transparent"
                  onClick={handleAddAdjustment}
                  disabled={!adjustmentAmount || !adjustmentNote}
                >
                  {language === "bn" ? "অ্যাডজাস্টমেন্ট যোগ করুন" : "Add Adjustment"}
                </Button>
              </CardContent>
            </Card>

            {/* Close register */}
            <Card className="border-destructive/50">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Lock className="w-4 h-4" />
                  {language === "bn" ? "রেজিস্টার বন্ধ করুন" : "Close Register"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <label className="text-sm text-muted-foreground">
                    {language === "bn" ? "প্রকৃত নগদ গণনা" : "Actual Cash Count"}
                  </label>
                  <Input
                    type="number"
                    placeholder={`৳${currentSession.expectedCash} (${language === "bn" ? "প্রত্যাশিত" : "expected"})`}
                    value={closingCash}
                    onChange={(e) => setClosingCash(e.target.value)}
                    className="mt-1"
                  />
                </div>

                {closingCash && Number(closingCash) !== currentSession.expectedCash && (
                  <div
                    className={cn(
                      "flex items-center gap-2 p-2 rounded-md text-sm",
                      Number(closingCash) > currentSession.expectedCash
                        ? "bg-success/10 text-success"
                        : "bg-destructive/10 text-destructive",
                    )}
                  >
                    <AlertCircle className="w-4 h-4" />
                    {Number(closingCash) > currentSession.expectedCash
                      ? `+৳${Number(closingCash) - currentSession.expectedCash} ${language === "bn" ? "বেশি" : "over"}`
                      : `-৳${currentSession.expectedCash - Number(closingCash)} ${language === "bn" ? "কম" : "short"}`}
                  </div>
                )}

                <Button variant="destructive" className="w-full" onClick={handleCloseRegister} disabled={!closingCash}>
                  <Lock className="w-4 h-4 mr-2" />
                  {language === "bn" ? "শিফট বন্ধ করুন" : "Close Shift"}
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  )
}
