"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ContactMessageStatus,
  useContactMessages,
  useUpdateContactMessageStatus,
} from "@/hooks/useContactMessages";
import { format } from "date-fns";
import { Mail, MessageSquare, Search } from "lucide-react";
import { useMemo, useState } from "react";

const statusColors: Record<ContactMessageStatus, string> = {
  new: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
  read: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  replied: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
};

export default function AdminContactMessages() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const {
    data: messages = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useContactMessages();
  const updateStatus = useUpdateContactMessageStatus();

  const selectedMessage = messages.find((message) => message.id === selectedId);
  const counts = useMemo(
    () => ({
      new: messages.filter((message) => message.status === "new").length,
      read: messages.filter((message) => message.status === "read").length,
      replied: messages.filter((message) => message.status === "replied").length,
    }),
    [messages],
  );
  const filteredMessages = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    return messages.filter((message) => {
      const matchesStatus =
        statusFilter === "all" || message.status === statusFilter;
      const matchesSearch =
        !searchTerm ||
        [message.name, message.email, message.subject, message.message].some(
          (value) => value.toLowerCase().includes(searchTerm),
        );
      return matchesStatus && matchesSearch;
    });
  }, [messages, search, statusFilter]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid gap-4 sm:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Contact Messages</h1>
        <p className="text-muted-foreground">
          Review and respond to messages sent from the contact page.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {(["new", "read", "replied"] as const).map((status) => (
          <Card
            key={status}
            className="cursor-pointer transition-colors hover:border-primary"
            onClick={() => setStatusFilter(status)}
          >
            <CardContent className="flex items-center justify-between pt-5">
              <span className="capitalize text-muted-foreground">{status}</span>
              <Badge className={statusColors[status]}>{counts[status]}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            aria-label="Search contact messages"
            placeholder="Search name, email, subject, or message..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All messages</SelectItem>
            <SelectItem value="new">New</SelectItem>
            <SelectItem value="read">Read</SelectItem>
            <SelectItem value="replied">Replied</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <p className="text-destructive">
              Could not load messages: {error.message}
            </p>
            <Button variant="outline" onClick={() => refetch()}>
              Try again
            </Button>
          </CardContent>
        </Card>
      ) : filteredMessages.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center py-12 text-center">
            <MessageSquare className="mb-4 h-10 w-10 text-muted-foreground" />
            <h2 className="font-semibold">No messages found</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Contact form submissions will appear here.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-card">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Sender</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">View</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredMessages.map((message) => (
                  <TableRow
                    key={message.id}
                    className="cursor-pointer"
                    onClick={() => setSelectedId(message.id)}
                  >
                    <TableCell>
                      <p className="font-medium">{message.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {message.email}
                      </p>
                    </TableCell>
                    <TableCell className="max-w-sm">
                      <p className="truncate font-medium">{message.subject}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {message.message}
                      </p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                      {format(new Date(message.created_at), "MMM d, yyyy h:mm a")}
                    </TableCell>
                    <TableCell>
                      <Badge className={statusColors[message.status]}>
                        {message.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="sm"
                        aria-label={`View message from ${message.name}`}
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedId(message.id);
                        }}
                      >
                        <Mail className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </div>
      )}

      <Dialog
        open={!!selectedMessage}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {selectedMessage && (
            <>
              <DialogHeader>
                <DialogTitle className="flex flex-wrap items-center gap-3">
                  <span>{selectedMessage.subject}</span>
                  <Badge className={statusColors[selectedMessage.status]}>
                    {selectedMessage.status}
                  </Badge>
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-5">
                <div className="rounded-lg border bg-muted/30 p-4 text-sm">
                  <p className="font-medium">{selectedMessage.name}</p>
                  <a
                    href={`mailto:${selectedMessage.email}`}
                    className="text-primary underline-offset-4 hover:underline"
                  >
                    {selectedMessage.email}
                  </a>
                  <p className="mt-2 text-muted-foreground">
                    Received{" "}
                    {format(new Date(selectedMessage.created_at), "PPpp")}
                  </p>
                </div>
                <div className="whitespace-pre-wrap break-words rounded-lg border p-4 text-sm leading-6">
                  {selectedMessage.message}
                </div>
                <div className="flex flex-wrap gap-2 border-t pt-4">
                  <Button asChild variant="outline">
                    <a
                      href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent(`Re: ${selectedMessage.subject}`)}`}
                    >
                      <Mail className="mr-2 h-4 w-4" />
                      Reply by email
                    </a>
                  </Button>
                  {selectedMessage.status !== "read" && (
                    <Button
                      variant="outline"
                      disabled={updateStatus.isPending}
                      onClick={() =>
                        updateStatus.mutate({
                          id: selectedMessage.id,
                          status: "read",
                        })
                      }
                    >
                      Mark as read
                    </Button>
                  )}
                  {selectedMessage.status !== "replied" && (
                    <Button
                      disabled={updateStatus.isPending}
                      onClick={() =>
                        updateStatus.mutate({
                          id: selectedMessage.id,
                          status: "replied",
                        })
                      }
                    >
                      Mark as replied
                    </Button>
                  )}
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
