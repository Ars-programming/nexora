"use client";

import { Archive, Copy, Ellipsis, Pencil, SlidersHorizontal, Trash2 } from "lucide-react";
import { useState } from "react";
import {
  Button,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
  Field,
  IconButton,
  Input,
  Popover,
  PopoverContent,
  PopoverTrigger,
  Progress,
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  StatusBadge,
  Textarea,
  Tooltip,
} from "@/components/ui";
import { Example, Row, Section } from "./section";

export function OverlaySection() {
  const [showDone, setShowDone] = useState(true);

  return (
    <Section
      id="overlays"
      description="Focus moves in when they open and returns when they close. Escape always works."
    >
      <Example title="Dialog and sheet">
        <Row>
          <Dialog>
            <DialogTrigger asChild>
              <Button>Open dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>New task</DialogTitle>
                <DialogDescription>Add it now and fill in the details later.</DialogDescription>
              </DialogHeader>
              <DialogBody className="grid gap-5">
                <Field label="Title">
                  <Input placeholder="Audit the checkout flow" />
                </Field>
                <Field label="Notes">
                  <Textarea />
                </Field>
              </DialogBody>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">Cancel</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button>Create task</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary">Open confirmation</Button>
            </DialogTrigger>
            <DialogContent size="sm">
              <DialogHeader>
                <DialogTitle>Delete this project?</DialogTitle>
                <DialogDescription>
                  Its 24 tasks will be deleted too. This can’t be undone.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">Keep project</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button variant="danger">Delete project</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="secondary">Open sheet</Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Checkout redesign</SheetTitle>
                <SheetDescription>A side drawer here, a bottom sheet on phones.</SheetDescription>
              </SheetHeader>
              <SheetBody className="grid content-start gap-5">
                <div className="flex gap-2">
                  <StatusBadge status="in-progress" />
                </div>
                <Progress value={64} aria-label="Checkout redesign progress" />
                <p className="text-fg-muted">16 of 25 tasks are done. The next review is Friday.</p>
              </SheetBody>
            </SheetContent>
          </Sheet>
        </Row>
      </Example>

      <Example title="Dropdown menu, popover, and tooltip">
        <Row>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary">Task actions</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start">
              <DropdownMenuLabel>NEX-128</DropdownMenuLabel>
              <DropdownMenuItem>
                <Pencil /> Edit <DropdownMenuShortcut>E</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy /> Duplicate <DropdownMenuShortcut>D</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>
                  <SlidersHorizontal /> Move to
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  <DropdownMenuItem>To do</DropdownMenuItem>
                  <DropdownMenuItem>In progress</DropdownMenuItem>
                  <DropdownMenuItem>Done</DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuItem disabled>
                <Archive /> Archive
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuCheckboxItem checked={showDone} onCheckedChange={setShowDone}>
                Show done tasks
              </DropdownMenuCheckboxItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem tone="danger">
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Popover>
            <PopoverTrigger asChild>
              <Button variant="secondary">Filter</Button>
            </PopoverTrigger>
            <PopoverContent align="start" aria-label="Filter tasks">
              <Field label="Title contains">
                <Input placeholder="checkout" />
              </Field>
            </PopoverContent>
          </Popover>

          <Tooltip content="More options">
            <IconButton aria-label="More options" variant="secondary">
              <Ellipsis />
            </IconButton>
          </Tooltip>
        </Row>
      </Example>
    </Section>
  );
}
