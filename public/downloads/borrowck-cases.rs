//! Seven programs that are memory-safe but that today's borrow checker (NLL) rejects.
//! Compile the file three ways and compare which functions the checker accepts:
//!
//!   rustc +stable  --edition=2024 --crate-type=lib borrowck-cases.rs                    # NLL
//!   rustc +nightly --edition=2024 --crate-type=lib -Zpolonius=next   borrowck-cases.rs  # Polonius Alpha
//!   rustc +nightly --edition=2024 --crate-type=lib -Zpolonius=legacy borrowck-cases.rs  # Datalog Polonius
//!
//! Nightlies since 2026-08-06 run Polonius Alpha by default; add -Zpolonius=off to get NLL back.

use std::collections::HashMap;
use std::hash::Hash;

// A. NLL problem case #3: return a borrow from one branch, borrow again in the other.
pub fn get_default<'r, K: Hash + Eq + Copy, V: Default>(map: &'r mut HashMap<K, V>, key: K) -> &'r mut V {
    match map.get_mut(&key) {
        Some(value) => value,
        None => {
            map.insert(key, V::default());
            map.get_mut(&key).unwrap()
        }
    }
}

// B. The smallest program Polonius Alpha accepts and NLL rejects.
pub fn reborrow(a: &mut u8) -> &mut u8 {
    let b = &mut *a;
    if true { b } else { a }
}

// C. Same shape with a Vec: return the element found, or push and return the new one.
pub fn first_zero_or_push(v: &mut Vec<i32>) -> &mut i32 {
    if let Some(x) = v.iter_mut().find(|x| **x == 0) {
        return x;
    }
    v.push(0);
    v.last_mut().unwrap()
}

// D. Filtering lending iterator (rust-lang/rust#92985): return the item from inside a loop.
pub trait LendingIterator {
    type Item<'a> where Self: 'a;
    fn next(&mut self) -> Option<Self::Item<'_>>;
}

pub struct Filter<I, P> {
    iter: I,
    predicate: P,
}

impl<I: LendingIterator, P> LendingIterator for Filter<I, P>
where
    P: FnMut(&I::Item<'_>) -> bool,
{
    type Item<'a> = I::Item<'a> where Self: 'a;

    fn next(&mut self) -> Option<I::Item<'_>> {
        while let Some(item) = self.iter.next() {
            if (self.predicate)(&item) {
                return Some(item);
            }
        }
        None
    }
}

// E, F, G. Walking a linked list with a cursor that is re-pointed at the next node.
// Datalog Polonius accepts all three; Polonius Alpha still rejects them.
pub struct Node {
    pub val: i32,
    pub next: Option<Box<Node>>,
}

pub fn last_mut(mut node: &mut Node) -> &mut Node {
    while let Some(next) = &mut node.next {
        node = next;
    }
    node
}

pub fn find_slot(mut cur: &mut Option<Box<Node>>, target: i32) -> &mut Option<Box<Node>> {
    while let Some(node) = cur {
        if node.val >= target {
            break;
        }
        cur = &mut node.next;
    }
    cur
}

pub fn conditional(mut p: &mut Option<Box<Node>>, advance: impl Fn(&Node) -> bool) {
    while let Some(now) = p {
        if advance(now) {
            p = &mut now.next;
        }
    }
}
