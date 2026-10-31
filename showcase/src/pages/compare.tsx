import { useEffect, useState, type ReactNode } from "react";
import {
  Avatar as TAvatar,
  Button as TButton,
  Card as TCard,
  Check,
  Checkbox as TCheckbox,
  Chip,
  ConfirmDialog,
  Count,
  DayPicker,
  Dialog as TDialog,
  EmptyState,
  Field as TField,
  Folder,
  Input as TInput,
  Keys,
  List,
  ListRow,
  MagnifyingGlass,
  Microphone,
  Option,
  OptionCheck,
  Panel,
  Picker,
  Plus,
  Progress as TProgress,
  SearchField,
  Segmented,
  SpeechBubble,
  Switch as TSwitch,
  Textarea as TTextarea,
  Tile,
  Tooltip as TTooltip,
  Trash,
  toast as tToast,
} from "@tangi/design/react";
import { toast as scToast } from "sonner";
import { Bold, ChevronRight, Inbox, Italic, Search, Trash2, Underline } from "lucide-react";
import { Page } from "../ui";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../shadcn/ui/alert-dialog";
import { Avatar, AvatarFallback, AvatarImage } from "../shadcn/ui/avatar";
import { Badge } from "../shadcn/ui/badge";
import { Bubble, BubbleContent, BubbleGroup } from "../shadcn/ui/bubble";
import { Button } from "../shadcn/ui/button";
import { ButtonGroup } from "../shadcn/ui/button-group";
import { Calendar } from "../shadcn/ui/calendar";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "../shadcn/ui/card";
import { Checkbox } from "../shadcn/ui/checkbox";
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from "../shadcn/ui/combobox";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../shadcn/ui/dialog";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from "../shadcn/ui/drawer";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../shadcn/ui/empty";
import { Field, FieldDescription, FieldLabel } from "../shadcn/ui/field";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "../shadcn/ui/hover-card";
import { Input } from "../shadcn/ui/input";
import { InputGroup, InputGroupAddon, InputGroupInput } from "../shadcn/ui/input-group";
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "../shadcn/ui/item";
import { Kbd, KbdGroup } from "../shadcn/ui/kbd";
import { Label } from "../shadcn/ui/label";
import { Message, MessageContent } from "../shadcn/ui/message";
import { NativeSelect, NativeSelectOption } from "../shadcn/ui/native-select";
import { Progress } from "../shadcn/ui/progress";
import { RadioGroup, RadioGroupItem } from "../shadcn/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../shadcn/ui/select";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "../shadcn/ui/sheet";
import { Skeleton } from "../shadcn/ui/skeleton";
import { Toaster } from "../shadcn/ui/sonner";
import { Spinner } from "../shadcn/ui/spinner";
import { Switch } from "../shadcn/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../shadcn/ui/tabs";
import { Textarea } from "../shadcn/ui/textarea";
import { Toggle } from "../shadcn/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "../shadcn/ui/toggle-group";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../shadcn/ui/tooltip";

const PEAR = new URL("../../../assets/avatars/pear.svg", import.meta.url).href;
const MICS = ["System default", "AirPods Pro", "MacBook Pro Microphone"];
const MOODS = ["Calm", "Cheerful", "Serious", "Sleepy", "Whispery"];

function Pair({ title, ours, theirs, children }: { title: string; ours: string; theirs: string; children: [ReactNode, ReactNode] }) {
  return (
    <section className="mb-10">
      <h2 className="mb-3 text-lg font-bold">{title}</h2>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="bg-app-box rounded-card min-w-0 p-5">
          <div className="text-ink-faint mb-4 text-xs font-semibold uppercase">Tangi · {ours}</div>
          {children[0]}
        </div>
        <div className="bg-sc-background text-sc-foreground border-sc-border rounded-card min-w-0 border p-5">
          <div className="text-sc-muted-foreground mb-4 text-xs font-semibold uppercase">shadcn · {theirs}</div>
          {children[1]}
        </div>
      </div>
    </section>
  );
}

const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-3">{children}</div>;
const Stack = ({ children }: { children: ReactNode }) => <div className="flex flex-col gap-4">{children}</div>;

export function Compare() {
  const [look, setLook] = useState<"tangi" | "shadcn">("tangi");
  useEffect(() => {
    const root = document.documentElement;
    if (look === "shadcn") root.dataset.scLook = "shadcn";
    else delete root.dataset.scLook;
    return () => void delete root.dataset.scLook;
  }, [look]);

  const [tDialog, setTDialog] = useState(false);
  const [tConfirm, setTConfirm] = useState(false);
  const [mic, setMic] = useState(MICS[0]);
  const [checked, setChecked] = useState(true);
  const [models, setModels] = useState(false);
  const [view, setView] = useState("list");
  const [day, setDay] = useState<Date>(new Date());
  const [date, setDate] = useState<Date | undefined>(new Date());
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - d.getDay() + 1 + i);
    return { date: d, dots: i % 3 };
  });

  return (
    <Page
      title="Compare"
      intro="Ours next to shadcn/ui, to decide what to keep, merge or replace."
    >
      <div className="bg-app/90 sticky top-0 z-10 -mx-2 mb-6 flex items-center gap-3 px-2 py-2 backdrop-blur">
        <span className="text-ink-dull text-sm">shadcn colours</span>
        <Segmented
          label="shadcn colours"
          value={look}
          onChange={setLook}
          options={[
            { value: "tangi", label: "In Tangi colours" },
            { value: "shadcn", label: "shadcn's own" },
          ]}
        />
      </div>
      <TooltipProvider>
      <Toaster />

      <Pair title="Button" ours="Button" theirs="button, button-group">
        <Stack>
          <Row>
            <TButton variant="primary">
              <Plus /> New voice
            </TButton>
            <TButton>Secondary</TButton>
            <TButton variant="soft">Soft</TButton>
            <TButton variant="ghost">Ghost</TButton>
            <TButton variant="danger">
              <Trash /> Delete
            </TButton>
          </Row>
          <Row>
            <TButton size="lg">Large</TButton>
            <TButton size="md">Medium</TButton>
            <TButton size="sm">Small</TButton>
            <TButton size="icon" aria-label="Search" title="Search">
              <MagnifyingGlass />
            </TButton>
          </Row>
        </Stack>
        <Stack>
          <Row>
            <Button>Default</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive">
              <Trash2 /> Delete
            </Button>
            <Button variant="link">Link</Button>
          </Row>
          <Row>
            <Button size="lg">Large</Button>
            <Button>Default</Button>
            <Button size="sm">Small</Button>
            <Button size="icon" aria-label="Search">
              <Search />
            </Button>
            <ButtonGroup>
              <Button variant="outline">Archive</Button>
              <Button variant="outline">Report</Button>
              <Button variant="outline">Snooze</Button>
            </ButtonGroup>
          </Row>
        </Stack>
      </Pair>

      <Pair title="Dialog" ours="Dialog" theirs="dialog, sheet, drawer">
        <Row>
          <TButton onClick={() => setTDialog(true)}>Open dialog</TButton>
          <TDialog
            open={tDialog}
            onClose={() => setTDialog(false)}
            eyebrow="Make a little space"
            title="A little detail."
            footer={
              <>
                <TButton variant="ghost" onClick={() => setTDialog(false)}>
                  Cancel
                </TButton>
                <TButton variant="primary" onClick={() => setTDialog(false)}>
                  <Check /> Save task
                </TButton>
              </>
            }
          >
            <TField label="Task">
              <TInput defaultValue="Give Heidi a shower" />
            </TField>
          </TDialog>
        </Row>
        <Row>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">Open dialog</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit task</DialogTitle>
                <DialogDescription>Make changes, then save.</DialogDescription>
              </DialogHeader>
              <Input defaultValue="Give Heidi a shower" />
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="outline">Cancel</Button>
                </DialogClose>
                <Button>Save</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline">Open sheet</Button>
            </SheetTrigger>
            <SheetContent>
              <SheetHeader>
                <SheetTitle>Voice details</SheetTitle>
                <SheetDescription>A side panel for longer edits.</SheetDescription>
              </SheetHeader>
              <div className="px-4">
                <Input defaultValue="Pear" />
              </div>
              <SheetFooter>
                <SheetClose asChild>
                  <Button>Done</Button>
                </SheetClose>
              </SheetFooter>
            </SheetContent>
          </Sheet>
          <Drawer>
            <DrawerTrigger asChild>
              <Button variant="outline">Open drawer</Button>
            </DrawerTrigger>
            <DrawerContent>
              <DrawerHeader>
                <DrawerTitle>Pick a mood</DrawerTitle>
                <DrawerDescription>A bottom sheet you can drag away.</DrawerDescription>
              </DrawerHeader>
              <DrawerFooter>
                <DrawerClose asChild>
                  <Button>Done</Button>
                </DrawerClose>
              </DrawerFooter>
            </DrawerContent>
          </Drawer>
        </Row>
      </Pair>

      <Pair title="Confirm" ours="ConfirmDialog" theirs="alert-dialog">
        <Row>
          <TButton onClick={() => setTConfirm(true)}>
            <Trash /> Delete a voice
          </TButton>
          <ConfirmDialog open={tConfirm} title="Delete Pear?" art={<img src={PEAR} alt="" width={72} height={72} />} onConfirm={() => {}} onClose={() => setTConfirm(false)}>
            <span>This voice and its recording will be deleted.</span>
            <span>Clips you already made stay in History.</span>
          </ConfirmDialog>
        </Row>
        <Row>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="outline">
                <Trash2 /> Delete a voice
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Pear?</AlertDialogTitle>
                <AlertDialogDescription>This voice and its recording will be deleted. Clips you already made stay in History.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction>Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </Row>
      </Pair>

      <Pair title="Picking one of many" ours="Picker" theirs="select, native-select, combobox">
        <Row>
          <Picker label="Microphone" value={mic} onChange={setMic} options={MICS.map((m) => ({ value: m, label: m }))} />
        </Row>
        <Stack>
          <Row>
            <Select defaultValue={MICS[0]}>
              <SelectTrigger className="w-56">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {MICS.map((m) => (
                  <SelectItem key={m} value={m}>
                    {m}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <NativeSelect defaultValue={MICS[0]}>
              {MICS.map((m) => (
                <NativeSelectOption key={m} value={m}>
                  {m}
                </NativeSelectOption>
              ))}
            </NativeSelect>
          </Row>
          <div className="w-56">
            <Combobox items={MOODS}>
              <ComboboxInput placeholder="Find a mood…" />
              <ComboboxContent>
                <ComboboxEmpty>No mood found.</ComboboxEmpty>
                <ComboboxList>
                  {(m: string) => (
                    <ComboboxItem key={m} value={m}>
                      {m}
                    </ComboboxItem>
                  )}
                </ComboboxList>
              </ComboboxContent>
            </Combobox>
          </div>
        </Stack>
      </Pair>

      <Pair title="Checks and switches" ours="Checkbox, Switch, OptionCheck" theirs="checkbox, switch, radio-group">
        <Stack>
          <label className="flex items-center gap-2 text-sm">
            <TCheckbox checked={checked} onChange={(e) => setChecked(e.target.checked)} /> Give Heidi a shower
          </label>
          <label className="flex items-center gap-2 text-sm">
            <TSwitch defaultChecked /> Start with the week view
          </label>
          <OptionCheck checked={models} onChange={setModels} title="Also remove the voice models" hint="Frees 13.6 GB. They download again if you make a voice later." />
        </Stack>
        <Stack>
          <div className="flex items-center gap-2">
            <Checkbox id="sc-check" defaultChecked />
            <Label htmlFor="sc-check">Give Heidi a shower</Label>
          </div>
          <div className="flex items-center gap-2">
            <Switch id="sc-switch" defaultChecked />
            <Label htmlFor="sc-switch">Start with the week view</Label>
          </div>
          <RadioGroup defaultValue="week">
            {["day", "week", "month"].map((v) => (
              <div key={v} className="flex items-center gap-2">
                <RadioGroupItem value={v} id={`sc-r-${v}`} />
                <Label htmlFor={`sc-r-${v}`}>By {v}</Label>
              </div>
            ))}
          </RadioGroup>
        </Stack>
      </Pair>

      <Pair title="Tooltip" ours="Tooltip (Cosy)" theirs="tooltip, hover-card">
        <Row>
          <TTooltip label="Search" combo="mod+k">
            <TButton size="icon" aria-label="Search">
              <MagnifyingGlass />
            </TButton>
          </TTooltip>
          <TTooltip label="Use again">
            <TButton size="icon" aria-label="Use again">
              <Microphone />
            </TButton>
          </TTooltip>
        </Row>
        <Row>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="icon" variant="outline" aria-label="Search">
                <Search />
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              Search <Kbd>⌘K</Kbd>
            </TooltipContent>
          </Tooltip>
          <HoverCard>
            <HoverCardTrigger asChild>
              <Button variant="link">@pear</Button>
            </HoverCardTrigger>
            <HoverCardContent className="w-64">
              <div className="flex gap-3">
                <Avatar>
                  <AvatarImage src={PEAR} />
                  <AvatarFallback>P</AvatarFallback>
                </Avatar>
                <div className="text-sm">
                  <div className="font-semibold">Pear</div>
                  <div className="text-sc-muted-foreground">A calm, warm voice. 12 clips.</div>
                </div>
              </div>
            </HoverCardContent>
          </HoverCard>
        </Row>
      </Pair>

      <Pair title="Toast" ours="Toast + Toaster" theirs="sonner">
        <Row>
          <TButton onClick={() => tToast("Freed 4.5 GB", { kind: "success" })}>Success</TButton>
          <TButton onClick={() => tToast("Couldn't save it: the disk is full", { kind: "error" })}>Problem</TButton>
          <TButton onClick={() => tToast("Start the voice engine to hear Serena.")}>Info</TButton>
        </Row>
        <Row>
          <Button variant="outline" onClick={() => scToast.success("Freed 4.5 GB")}>
            Success
          </Button>
          <Button variant="outline" onClick={() => scToast.error("Couldn't save it", { description: "The disk is full." })}>
            Problem
          </Button>
          <Button variant="outline" onClick={() => scToast("Start the voice engine to hear Serena.", { action: { label: "Start", onClick: () => {} } })}>
            Info + action
          </Button>
        </Row>
      </Pair>

      <Pair title="Switching views" ours="Segmented" theirs="tabs, toggle, toggle-group">
        <Segmented
          label="View"
          value={view}
          onChange={setView}
          options={[
            { value: "list", label: "By project" },
            { value: "day", label: "By day" },
            { value: "board", label: "Board" },
          ]}
        />
        <Stack>
          <Tabs defaultValue="list">
            <TabsList>
              <TabsTrigger value="list">By project</TabsTrigger>
              <TabsTrigger value="day">By day</TabsTrigger>
              <TabsTrigger value="board">Board</TabsTrigger>
            </TabsList>
            <TabsContent value="list" className="text-sc-muted-foreground pt-2 text-sm">
              Tabs come with their panels.
            </TabsContent>
          </Tabs>
          <Row>
            <ToggleGroup type="multiple" variant="outline">
              <ToggleGroupItem value="b" aria-label="Bold">
                <Bold />
              </ToggleGroupItem>
              <ToggleGroupItem value="i" aria-label="Italic">
                <Italic />
              </ToggleGroupItem>
              <ToggleGroupItem value="u" aria-label="Underline">
                <Underline />
              </ToggleGroupItem>
            </ToggleGroup>
            <Toggle aria-label="Bold">
              <Bold /> Bold
            </Toggle>
          </Row>
        </Stack>
      </Pair>

      <Pair title="Fields" ours="Field, Input, Textarea, SearchField" theirs="field, label, input, textarea, input-group">
        <Stack>
          <TField label="Voice name" hint="Shown in your voice list.">
            <TInput placeholder="Pear" />
          </TField>
          <TField label="A note" optional>
            <TTextarea placeholder="Anything to remember?" />
          </TField>
          <SearchField placeholder="Find a voice…" />
        </Stack>
        <Stack>
          <Field>
            <FieldLabel htmlFor="sc-name">Voice name</FieldLabel>
            <Input id="sc-name" placeholder="Pear" />
            <FieldDescription>Shown in your voice list.</FieldDescription>
          </Field>
          <Field>
            <FieldLabel htmlFor="sc-note">A note</FieldLabel>
            <Textarea id="sc-note" placeholder="Anything to remember?" />
          </Field>
          <InputGroup>
            <InputGroupInput placeholder="Find a voice…" />
            <InputGroupAddon>
              <Search />
            </InputGroupAddon>
            <InputGroupAddon align="inline-end">12 voices</InputGroupAddon>
          </InputGroup>
        </Stack>
      </Pair>

      <Pair title="Cards and empty states" ours="Card, Panel, Tile, EmptyState" theirs="card, empty">
        <Stack>
          <Row>
            <Tile icon={Microphone} label="Record" description="Read it out loud" />
            <Tile icon={Folder} label="Upload" description="A clip you have" />
          </Row>
          <Panel>A panel groups related things.</Panel>
          <TCard>A card stands on its own.</TCard>
          <EmptyState title="No voices yet" action={<TButton variant="primary">Make a voice</TButton>}>
            Record a minute of talking and Tangi learns your voice.
          </EmptyState>
        </Stack>
        <Stack>
          <Card>
            <CardHeader>
              <CardTitle>Pear</CardTitle>
              <CardDescription>A calm, warm voice.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm">12 clips · made last week</CardContent>
            <CardFooter>
              <Button size="sm">Use this voice</Button>
            </CardFooter>
          </Card>
          <Empty className="border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Inbox />
              </EmptyMedia>
              <EmptyTitle>No voices yet</EmptyTitle>
              <EmptyDescription>Record a minute of talking and we learn your voice.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <Button>Make a voice</Button>
            </EmptyContent>
          </Empty>
        </Stack>
      </Pair>

      <Pair title="Little labels" ours="Chip, Count, Avatar, Keys" theirs="badge, avatar, kbd">
        <Row>
          <Chip>Tue</Chip>
          <Chip variant="accent">Today</Chip>
          <Chip tone="green">Done</Chip>
          <Count>3/7</Count>
          <TAvatar src={PEAR} kind="fruit" size={40} />
          <Keys combo="mod+shift+k" />
        </Row>
        <Row>
          <Badge variant="secondary">Tue</Badge>
          <Badge>Today</Badge>
          <Badge variant="outline">Done</Badge>
          <Badge variant="destructive">Late</Badge>
          <Avatar>
            <AvatarImage src={PEAR} />
            <AvatarFallback>P</AvatarFallback>
          </Avatar>
          <KbdGroup>
            <Kbd>⌘</Kbd>
            <Kbd>⇧</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </Row>
      </Pair>

      <Pair title="Rows" ours="List, ListRow, Option + Picked" theirs="item">
        <Stack>
          <List>
            <ListRow leading={<TCheckbox aria-label="Done" />} meta={<Chip>Tue</Chip>}>
              Marinate the chicken
            </ListRow>
            <ListRow leading={<TCheckbox aria-label="Done" defaultChecked />} meta={<Chip>Wed</Chip>}>
              Do the laundry
            </ListRow>
          </List>
          <div role="listbox" aria-label="Voices">
            <Option leading={<TAvatar src={PEAR} kind="fruit" size={28} />} selected>
              Pear
            </Option>
            <Option leading={<TAvatar src={PEAR} kind="fruit" size={28} />}>Apple</Option>
          </div>
        </Stack>
        <Stack>
          <Item variant="outline">
            <ItemMedia>
              <Avatar>
                <AvatarImage src={PEAR} />
                <AvatarFallback>P</AvatarFallback>
              </Avatar>
            </ItemMedia>
            <ItemContent>
              <ItemTitle>Pear</ItemTitle>
              <ItemDescription>A calm, warm voice.</ItemDescription>
            </ItemContent>
            <ItemActions>
              <Button size="sm" variant="outline">
                Use
              </Button>
            </ItemActions>
          </Item>
          <Item variant="muted" size="sm" asChild>
            <a href="#/compare">
              <ItemContent>
                <ItemTitle>Do the laundry</ItemTitle>
              </ItemContent>
              <ItemActions>
                <ChevronRight className="size-4" />
              </ItemActions>
            </a>
          </Item>
        </Stack>
      </Pair>

      <Pair title="Progress and loading" ours="Progress" theirs="progress, spinner, skeleton">
        <Stack>
          <TProgress value={0.6} label="Making your voice" />
          <TProgress value={0.3} tone="green" label="Downloading" />
        </Stack>
        <Stack>
          <Progress value={60} />
          <Row>
            <Spinner /> <span className="text-sm">Making your voice…</span>
          </Row>
          <div className="flex items-center gap-3">
            <Skeleton className="size-10 rounded-full" />
            <div className="flex flex-col gap-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-28" />
            </div>
          </div>
        </Stack>
      </Pair>

      <Pair title="Dates" ours="DayPicker" theirs="calendar">
        <DayPicker days={week} value={day} onChange={setDay} />
        <Calendar mode="single" selected={date} onSelect={setDate} className="border-sc-border rounded-sc-lg border" />
      </Pair>

      <Pair title="Chat" ours="SpeechBubble" theirs="bubble, message">
        <Stack>
          <SpeechBubble>Hi! Say a few lines and I'll learn your voice.</SpeechBubble>
          <SpeechBubble>Peel you later!</SpeechBubble>
        </Stack>
        <Stack>
          <Message>
            <MessageContent>
              <BubbleGroup>
                <Bubble>
                  <BubbleContent>Hi! Say a few lines and I'll learn your voice.</BubbleContent>
                </Bubble>
              </BubbleGroup>
            </MessageContent>
          </Message>
          <Message align="end">
            <MessageContent>
              <BubbleGroup>
                <Bubble align="end" variant="secondary">
                  <BubbleContent>Okay, here goes.</BubbleContent>
                </Bubble>
              </BubbleGroup>
            </MessageContent>
          </Message>
        </Stack>
      </Pair>
      </TooltipProvider>
    </Page>
  );
}
